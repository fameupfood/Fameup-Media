
import { db as database, firestore } from './firebase';
import { ref, set, get, update, onValue, push, remove, runTransaction } from 'firebase/database';
import { 
  collection, doc, setDoc, addDoc, getDoc, updateDoc, 
  query, where, orderBy, onSnapshot, serverTimestamp, increment 
} from 'firebase/firestore';
import { User, Campaign, CampaignStatus, SmmService, SmmOrder, OrderStatus, Transaction, PlatformSettings, UserRole, Application, ApplicationStatus, InfluencerPayout, ContentSubmission, BlogPost, VerificationRequest, ChatMessage, ChatSession, AppInstall, PartnerRequest } from '../types';

export const db = {
  // --- USERS ---
  
  createUser: async (user: User, referredBy?: string) => {
    // FIX: Sanitize user object to prevent "undefined" error in Firebase
    const userToSave = { ...user, isPublicProfile: true }; // Default public
    
    // Ensure whatsapp is string (empty if missing)
    if (!userToSave.whatsapp) {
        userToSave.whatsapp = "";
    }

    // Init referral data
    userToSave.referralCount = 0;
    userToSave.referralCode = user.id;
    userToSave.partnerStatus = 'IDLE';
    userToSave.partnerBadge = false;

    // Handle Referral Logic
    if (user.role === UserRole.INFLUENCER && referredBy && referredBy !== user.id) {
        userToSave.referredBy = referredBy;
        // Increment referrer count in background
        db.incrementReferral(referredBy);
    }

    // Remove any other undefined keys
    Object.keys(userToSave).forEach(key => {
        if ((userToSave as any)[key] === undefined) {
            delete (userToSave as any)[key];
        }
    });

    // 1. Write to Realtime Database (Primary Source of Truth for Admin/Auth)
    await set(ref(database, `users/${user.id}`), userToSave);

    // 2. Write to Firestore (Mirror for Public Querying & Chat Profile)
    // This allows us to use Firestore Security Rules for public "verified" filtering
    await setDoc(doc(firestore, 'users', user.id), userToSave);
  },

  incrementReferral: async (referrerId: string) => {
      const userRef = ref(database, `users/${referrerId}`);
      try {
          await runTransaction(userRef, (user: User | null) => {
              if (user) {
                  user.referralCount = (user.referralCount || 0) + 1;
                  // Referral count now tracks towards Partner Badge only.
                  // Auto-verification for Blue Tick is removed.
              }
              return user;
          });

          // Sync changes to Firestore for the Referrer
          const snapshot = await get(userRef);
          if (snapshot.exists()) {
              const updatedUser = snapshot.val();
              const fsRef = doc(firestore, 'users', referrerId);
              await updateDoc(fsRef, {
                  referralCount: updatedUser.referralCount
              });
          }
      } catch (error) {
          console.error("Error incrementing referral:", error);
      }
  },

  getUser: async (userId: string): Promise<User | null> => {
    try {
      // Primary fetch from RTDB
      const snapshot = await get(ref(database, `users/${userId}`));
      return snapshot.exists() ? snapshot.val() : null;
    } catch (e) {
      console.error("Error fetching user:", e);
      return null;
    }
  },

  subscribeToUser: (userId: string, callback: (user: User | null) => void) => {
    const userRef = ref(database, `users/${userId}`);
    return onValue(userRef, (snapshot) => {
      callback(snapshot.exists() ? snapshot.val() : null);
    }, (error) => {
      // Suppress permission denied errors
      if ((error as any).code !== 'PERMISSION_DENIED') {
        console.error("Error subscribing to user:", error);
      }
      callback(null);
    });
  },

  updateUserProfile: async (userId: string, updates: Partial<User>) => {
    // 1. Update RTDB
    await update(ref(database, `users/${userId}`), updates);

    // 2. Update Firestore (Mirror)
    // We try to update. If the doc doesn't exist in Firestore (legacy user),
    // we fetch the full profile from RTDB and create it in Firestore.
    const userRef = doc(firestore, 'users', userId);
    try {
        await updateDoc(userRef, updates);
    } catch (e: any) {
        // If document not found, sync from RTDB
        if (e.code === 'not-found') {
            const fullUserSnap = await get(ref(database, `users/${userId}`));
            if (fullUserSnap.exists()) {
                const fullUser = fullUserSnap.val();
                // Merge existing data with new updates
                await setDoc(userRef, { ...fullUser, ...updates });
            }
        } else {
            console.error("Error updating Firestore profile:", e);
        }
    }
  },

  subscribeToUsers: (callback: (users: User[]) => void) => {
    const usersRef = ref(database, 'users');
    return onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      const userList = data ? Object.values(data) as User[] : [];
      // Normalize
      userList.forEach(u => {
          if (!u.contentTypes) u.contentTypes = [];
          if (!u.languages) u.languages = [];
          if (u.isPublicProfile === undefined) u.isPublicProfile = true;
          if (u.referralCount === undefined) u.referralCount = 0;
      });
      userList.sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime());
      callback(userList);
    }, (error) => {
      if ((error as any).code !== 'PERMISSION_DENIED') {
        console.error("Error subscribing to users:", error);
      }
      callback([]);
    });
  },

  subscribeToVerifiedCreators: (callback: (users: User[]) => void) => {
    // CHANGED: Use Firestore for Public Listing
    // Query: Users who are verified. 
    // Security Rules should allow read access to documents where isVerified == true
    const usersRef = collection(firestore, 'users');
    const q = query(
        usersRef, 
        where('isVerified', '==', true)
    );
    
    return onSnapshot(q, (snapshot) => {
        const users = snapshot.docs.map(doc => doc.data() as User);
        
        // Client-side Filter for extra safety and sorting
        const filtered = users.filter(u => 
            u.role === UserRole.INFLUENCER && 
            u.verificationStatus === 'APPROVED' &&
            u.isPublicProfile !== false
        );

        // Sort by followers descending
        filtered.sort((a, b) => (b.followers || 0) - (a.followers || 0));
        
        callback(filtered);
    }, (error) => {
        console.error("Error subscribing to verified creators (Firestore):", error);
        callback([]);
    });
  },

  updateUserStatus: async (userId: string, status: 'approved' | 'blocked') => {
    await db.updateUserProfile(userId, { status });
  },

  updateUserRole: async (userId: string, role: UserRole) => {
    await db.updateUserProfile(userId, { role });
  },

  deleteUser: async (userId: string) => {
    await remove(ref(database, `users/${userId}`));
    // Also delete from Firestore
    await import('firebase/firestore').then(({ deleteDoc, doc }) => {
        deleteDoc(doc(firestore, 'users', userId));
    });
  },

  // --- PARTNER BADGE ---

  submitPartnerRequest: async (userId: string) => {
    const userSnap = await get(ref(database, `users/${userId}`));
    if (!userSnap.exists()) throw new Error("User not found");
    const user = userSnap.val() as User;

    if (!user.referralCount || user.referralCount < 10) {
      throw new Error("You need 10 verified referrals to request the Partner Badge.");
    }

    const reqRef = push(ref(database, 'partner_requests'));
    const request: PartnerRequest = {
        id: reqRef.key!,
        userId,
        userName: user.name,
        userEmail: user.email,
        userInstagram: user.instagram || '',
        referralCount: user.referralCount,
        status: 'PENDING',
        submittedAt: new Date().toISOString()
    };
    
    await set(reqRef, request);
    // Use partnerRequest: true for filtering logic if needed later
    await db.updateUserProfile(userId, { partnerStatus: 'PENDING', partnerRequest: true });
  },

  subscribeToPartnerRequests: (callback: (reqs: PartnerRequest[]) => void) => {
    const refPath = ref(database, 'partner_requests');
    return onValue(refPath, (snapshot) => {
        const data = snapshot.val();
        const list = data ? Object.values(data) as PartnerRequest[] : [];
        list.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
        callback(list);
    }, (error) => {
        if ((error as any).code !== 'PERMISSION_DENIED') {
            console.error("Error subscribing to partner requests:", error);
        }
        callback([]);
    });
  },

  approvePartnerRequest: async (reqId: string, userId: string) => {
    const now = new Date().toISOString();
    // Update the request record
    await update(ref(database, `partner_requests/${reqId}`), { status: 'APPROVED' });
    
    // Update User Profile with specific fields
    await db.updateUserProfile(userId, { 
        partnerStatus: 'APPROVED',
        partnerBadge: true,
        partnerApprovedAt: now,
        partnerRequest: false, // Clear the request flag as it's processed
        partnerRevoked: false // Clear revoked status if re-approved
    });
  },

  rejectPartnerRequest: async (reqId: string, userId: string) => {
    // Update the request record
    await update(ref(database, `partner_requests/${reqId}`), { status: 'REJECTED' });
    
    // Update User Profile
    await db.updateUserProfile(userId, { 
        partnerStatus: 'REJECTED',
        partnerBadge: false,
        partnerRequest: false // Clear the request flag
    });
  },

  revokePartnerBadge: async (userId: string) => {
    await db.updateUserProfile(userId, { 
        partnerStatus: 'REVOKED',
        partnerBadge: false,
        partnerRevoked: true
    });
  },

  // Legacy method kept for safety, redirects to revoke
  removePartnerBadge: async (userId: string) => {
    await db.revokePartnerBadge(userId);
  },

  // --- SHORTLISTS ---
  
  toggleShortlist: async (brandId: string, influencerId: string) => {
      const refPath = ref(database, `shortlists/${brandId}/${influencerId}`);
      const snap = await get(refPath);
      if (snap.exists()) {
          await remove(refPath);
      } else {
          await set(refPath, true);
      }
  },

  subscribeToShortlist: (brandId: string, callback: (ids: string[]) => void) => {
      return onValue(ref(database, `shortlists/${brandId}`), (snapshot) => {
          callback(snapshot.exists() ? Object.keys(snapshot.val()) : []);
      }, (error) => {
          if ((error as any).code !== 'PERMISSION_DENIED') {
            console.error("Error subscribing to shortlist:", error);
          }
          callback([]);
      });
  },

  // --- CHAT SYSTEM (FIRESTORE) ---

  startChat: async (myId: string, myName: string, otherId: string, otherName: string) => {
      const sortedIds = [myId, otherId].sort();
      const chatId = `${sortedIds[0]}_${sortedIds[1]}`;
      const chatRef = doc(firestore, 'chats', chatId);
      const chatSnap = await getDoc(chatRef);

      if (!chatSnap.exists()) {
          const newChat: Partial<ChatSession> = {
              id: chatId,
              participants: [myId, otherId],
              participantNames: {
                  [myId]: myName,
                  [otherId]: otherName
              },
              lastMessage: '',
              lastMessageTime: serverTimestamp(),
              unreadCounts: {
                  [myId]: 0,
                  [otherId]: 0
              },
              createdAt: serverTimestamp()
          };
          
          await setDoc(chatRef, newChat);
      }
      return chatId;
  },

  subscribeToChats: (userId: string, callback: (chats: ChatSession[]) => void) => {
      const chatsRef = collection(firestore, 'chats');
      // FIXED: Removed orderBy('lastMessageTime', 'desc') to avoid requiring a composite index.
      // We sort client-side instead.
      const q = query(
          chatsRef, 
          where('participants', 'array-contains', userId)
      );
      
      return onSnapshot(q, (snapshot) => {
          const chats = snapshot.docs.map(doc => {
              const data = doc.data();
              return { 
                  id: doc.id, 
                  ...data,
                  // Handle possibly null timestamp if it's currently writing
                  lastMessageTime: data.lastMessageTime?.toMillis() || Date.now() 
              } as ChatSession;
          });
          // Client-side sort
          chats.sort((a, b) => b.lastMessageTime - a.lastMessageTime);
          callback(chats);
      });
  },

  sendMessage: async (chatId: string, senderId: string, senderName: string, text: string = '', imageUrl?: string) => {
      const messagesRef = collection(firestore, 'chats', chatId, 'messages');
      const chatRef = doc(firestore, 'chats', chatId);

      // 1. Add Message to Subcollection
      await addDoc(messagesRef, {
          senderId,
          senderName,
          text,
          imageUrl: imageUrl || null, // FIXED: Firestore does not allow "undefined" values
          timestamp: serverTimestamp(),
          read: false
      });

      // 2. Update Metadata
      // Determine other user to increment unread count
      const chatSnap = await getDoc(chatRef);
      if (chatSnap.exists()) {
          const data = chatSnap.data();
          const otherId = data.participants.find((p: string) => p !== senderId);
          
          if (otherId) {
              await updateDoc(chatRef, {
                  lastMessage: text || (imageUrl ? 'Sent an image' : 'New message'),
                  lastMessageTime: serverTimestamp(),
                  [`unreadCounts.${otherId}`]: increment(1)
              });
          }
      }
  },

  subscribeToMessages: (chatId: string, callback: (messages: ChatMessage[]) => void) => {
      const messagesRef = collection(firestore, 'chats', chatId, 'messages');
      const q = query(messagesRef, orderBy('timestamp', 'asc'));

      return onSnapshot(q, (snapshot) => {
          const messages = snapshot.docs.map(doc => {
              const data = doc.data();
              return {
                  id: doc.id,
                  ...data,
                  timestamp: data.timestamp?.toMillis() || Date.now()
              } as ChatMessage;
          });
          callback(messages);
      });
  },

  markMessagesRead: async (chatId: string, userId: string) => {
      const chatRef = doc(firestore, 'chats', chatId);
      // Reset unread count for this user
      await updateDoc(chatRef, {
          [`unreadCounts.${userId}`]: 0
      });
  },

  // --- APP ANALYTICS (RTDB) ---

  trackAppOpen: async (deviceId: string, platform: 'android' | 'ios' | 'web', appVersion: string) => {
    const installRef = ref(database, `app_analytics/${deviceId}`);
    const snapshot = await get(installRef);
    
    const now = new Date();
    const updates: any = {
      lastActive: now.toISOString(),
      lastActiveTimestamp: now.getTime(),
      platform,
      appVersion
    };

    if (!snapshot.exists()) {
      // First time install
      updates.deviceId = deviceId;
      updates.installDate = now.toISOString();
      console.log(`[Analytics] New Install Detected: ${deviceId}`);
    }

    await update(installRef, updates);
  },

  subscribeToAppAnalytics: (callback: (data: AppInstall[]) => void) => {
    const analyticsRef = ref(database, 'app_analytics');
    return onValue(analyticsRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) as AppInstall[] : [];
      // Calculate status dynamically
      const now = Date.now();
      const processed = list.map(item => {
        const diff = now - item.lastActiveTimestamp;
        let status: 'Active' | 'Churned' | 'Online' = 'Active';
        if (diff < 5 * 60 * 1000) status = 'Online'; // 5 mins
        else if (diff > 30 * 24 * 60 * 60 * 1000) status = 'Churned'; // 30 days
        
        return { ...item, status };
      });
      
      processed.sort((a, b) => b.lastActiveTimestamp - a.lastActiveTimestamp);
      callback(processed);
    }, (error) => {
      if ((error as any).code !== 'PERMISSION_DENIED') {
        console.error("Error subscribing to analytics:", error);
      }
      callback([]);
    });
  },

  // --- CSV EXPORT UTILITY ---
  
  exportToCSV: (data: any[], filename: string) => {
      if (data.length === 0) return;
      
      const headers = Object.keys(data[0]);
      const csvContent = [
          headers.join(','),
          ...data.map(row => headers.map(fieldName => {
              const val = row[fieldName];
              return `"${val !== undefined && val !== null ? String(val).replace(/"/g, '""') : ''}"`;
          }).join(','))
      ].join('\r\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  },

  // --- VERIFICATION (MANUAL) ---

  submitVerificationRequest: async (userId: string, transactionId: string, screenshotUrl?: string) => {
    const userSnap = await get(ref(database, `users/${userId}`));
    if (!userSnap.exists()) throw new Error("User not found");
    const user = userSnap.val() as User;

    const reqRef = push(ref(database, 'verification_requests'));
    const request: VerificationRequest = {
        id: reqRef.key!,
        userId,
        userName: user.name,
        userEmail: user.email,
        userRole: user.role,
        amount: 99, // Updated Price
        upiId: 'fameupmedia@axl',
        transactionId,
        screenshotUrl: screenshotUrl || '',
        status: 'PENDING',
        submittedAt: new Date().toISOString()
    };
    
    await set(reqRef, request);
    await db.updateUserProfile(userId, { verificationStatus: 'PENDING' });
  },

  subscribeToVerificationRequests: (callback: (reqs: VerificationRequest[]) => void) => {
    const refPath = ref(database, 'verification_requests');
    return onValue(refPath, (snapshot) => {
        const data = snapshot.val();
        const list = data ? Object.values(data) as VerificationRequest[] : [];
        list.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
        callback(list);
    }, (error) => {
        if ((error as any).code !== 'PERMISSION_DENIED') {
            console.error("Error subscribing to verifications:", error);
        }
        callback([]);
    });
  },

  approveVerification: async (reqId: string, userId: string) => {
    await update(ref(database, `verification_requests/${reqId}`), { status: 'APPROVED' });
    await db.updateUserProfile(userId, { 
        isVerified: true, 
        verificationStatus: 'APPROVED' 
    });
  },

  rejectVerification: async (reqId: string, userId: string) => {
    await update(ref(database, `verification_requests/${reqId}`), { status: 'REJECTED' });
    await db.updateUserProfile(userId, { 
        verificationStatus: 'REJECTED' 
    });
  },

  // --- BRAND PAYMENTS (DIRECT MODEL) ---

  submitBrandPayment: async (brandId: string, campaignId: string, amount: number, method: string, utr: string) => {
    const userSnap = await get(ref(database, `users/${brandId}`));
    const brandName = userSnap.exists() ? userSnap.val().name : 'Unknown';

    const txnRef = push(ref(database, 'transactions'));
    const newTxn: Transaction = {
      id: txnRef.key!,
      brandId,
      brandName,
      campaignId,
      amount,
      paymentMethod: method,
      utr,
      status: 'PENDING',
      receivedBy: 'FameUpMedia',
      verifiedBy: '',
      createdAt: new Date().toISOString()
    };
    await set(txnRef, newTxn);
  },

  verifyBrandPayment: async (txnId: string) => {
    const txnRef = ref(database, `transactions/${txnId}`);
    const snapshot = await get(txnRef);
    if (!snapshot.exists()) throw new Error("Transaction not found");
    const txn = snapshot.val() as Transaction;

    // 1. Mark Transaction as Verified
    await update(txnRef, { status: 'VERIFIED' });

    // 2. Mark Campaign as Paid and APPROVED (Live)
    if (txn.campaignId) {
       await update(ref(database, `campaigns/${txn.campaignId}`), { 
         paymentStatus: 'PAID',
         status: CampaignStatus.APPROVED
       });
    }
  },

  rejectBrandPayment: async (txnId: string) => {
    await update(ref(database, `transactions/${txnId}`), { status: 'REJECTED' });
  },

  subscribeToTransactions: (callback: (txns: Transaction[]) => void) => {
    const txnRef = ref(database, 'transactions');
    return onValue(txnRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) as Transaction[] : [];
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(list);
    }, (error) => {
      if ((error as any).code !== 'PERMISSION_DENIED') {
        console.error("Error subscribing to transactions:", error);
      }
      callback([]);
    });
  },

  // --- INFLUENCER PAYOUTS (MANUAL) ---

  createPayoutRecord: async (campaignId: string, influencerId: string, amount: number) => {
    const campSnap = await get(ref(database, `campaigns/${campaignId}`));
    const infSnap = await get(ref(database, `users/${influencerId}`));
    
    if (campSnap.exists() && infSnap.exists()) {
        const payoutRef = push(ref(database, 'influencer_payouts'));
        const payout: InfluencerPayout = {
          id: payoutRef.key!,
          influencerId,
          influencerName: infSnap.val().name,
          campaignId,
          campaignTitle: campSnap.val().title,
          amount,
          paymentStatus: 'UNPAID',
          paidBy: 'ADMIN',
          paidAt: undefined,
          createdAt: new Date().toISOString()
        };
        await set(payoutRef, payout);
    }
  },

  markInfluencerPaid: async (payoutId: string) => {
    await update(ref(database, `influencer_payouts/${payoutId}`), {
      paymentStatus: 'PAID',
      paidAt: new Date().toISOString()
    });
  },

  subscribeToPayouts: (callback: (payouts: InfluencerPayout[]) => void) => {
    const refPath = ref(database, 'influencer_payouts');
    return onValue(refPath, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) as InfluencerPayout[] : [];
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(list);
    }, (error) => {
      if ((error as any).code !== 'PERMISSION_DENIED') {
        console.error("Error subscribing to payouts:", error);
      }
      callback([]);
    });
  },

  // --- CAMPAIGNS ---

  createCampaign: async (campaignData: any) => {
    const campRef = push(ref(database, 'campaigns'));
    
    // Default status to APPROVED if not specified (legacy behavior), 
    // unless explicitly PENDING (for Mediators)
    const initialStatus = campaignData.status || CampaignStatus.APPROVED;
    const initialPaymentStatus = campaignData.paymentStatus || 'PAID';

    const newCamp: Campaign = {
      ...campaignData,
      id: campRef.key!,
      // Ensure arrays are initialized
      platform: campaignData.platform || [],
      applicants: [],
      status: initialStatus,
      paymentStatus: initialPaymentStatus, 
      createdAt: new Date().toISOString()
    };
    await set(campRef, newCamp);
  },

  subscribeToCampaigns: (callback: (campaigns: Campaign[]) => void) => {
    const campRef = ref(database, 'campaigns');
    return onValue(campRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) as Campaign[] : [];
      // Data normalization to prevent crashes
      list.forEach(c => {
        if (!c.applicants) c.applicants = [];
        if (!c.platform) c.platform = [];
        if (!c.deliverables) c.deliverables = [];
        if (!c.targetCities) c.targetCities = [];
        if (!c.targetNiches) c.targetNiches = [];
        if (!c.dos) c.dos = [];
        if (!c.donts) c.donts = [];
      });
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(list);
    }, (error) => {
      if ((error as any).code !== 'PERMISSION_DENIED') {
        console.error("Error subscribing to campaigns:", error);
      }
      callback([]);
    });
  },

  updateCampaignStatus: async (campaignId: string, status: CampaignStatus) => {
    await update(ref(database, `campaigns/${campaignId}`), { status });
  },

  updateCampaign: async (campaignId: string, updates: Partial<Campaign>) => {
    await update(ref(database, `campaigns/${campaignId}`), updates);
  },
  
  deleteCampaign: async (campaignId: string) => {
    await remove(ref(database, `campaigns/${campaignId}`));
  },

  // --- APPLICATIONS & CONTENT SUBMISSION ---

  applyToCampaign: async (campaignId: string, userId: string) => {
    const userSnap = await get(ref(database, `users/${userId}`));
    if(!userSnap.exists()) throw new Error("User not found");
    const user = userSnap.val() as User;

    // Strict Check (Redundant to UI check but good for safety)
    if (!user.whatsapp || user.whatsapp.length < 10) throw new Error("WhatsApp number is mandatory for applying.");

    const appRef = ref(database, `applications/${campaignId}/${userId}`);
    const appSnap = await get(appRef);
    if(appSnap.exists()) throw new Error("You have already applied to this campaign.");

    // Create Application
    const application: Application = {
      id: `${campaignId}_${userId}`,
      campaignId,
      influencerId: userId,
      influencerName: user.name,
      influencerEmail: user.email,
      influencerWhatsapp: user.whatsapp,
      influencerInstagram: user.instagram || '',
      influencerCity: user.city || '',
      influencerIsVerified: user.isVerified || false,
      status: 'APPLIED',
      appliedAt: new Date().toISOString()
    };
    await set(appRef, application);

    const campRef = ref(database, `campaigns/${campaignId}`);
    const campSnap = await get(campRef);
    if (campSnap.exists()) {
      const campaign = campSnap.val() as Campaign;
      const applicants = campaign.applicants || [];
      if (!applicants.includes(userId)) {
        applicants.push(userId);
        await update(campRef, { applicants });
      }
    }
  },

  subscribeToAllApplications: (callback: (apps: Application[]) => void) => {
      const rootAppsRef = ref(database, 'applications');
      return onValue(rootAppsRef, (snapshot) => {
          const allApps: Application[] = [];
          if (snapshot.exists()) {
            snapshot.forEach((campSnap) => {
                campSnap.forEach((appSnap) => {
                    const app = appSnap.val();
                    if(!app.submissions) app.submissions = [];
                    allApps.push(app);
                });
            });
          }
          callback(allApps);
      }, (error) => {
          if ((error as any).code !== 'PERMISSION_DENIED') {
            console.error("Error subscribing to applications:", error);
          }
          callback([]);
      });
  },

  updateApplicationStatus: async (campaignId: string, influencerId: string, status: ApplicationStatus, feedback?: string) => {
    const updates: any = { status };
    if (feedback !== undefined) updates.brandFeedback = feedback;
    
    await update(ref(database, `applications/${campaignId}/${influencerId}`), updates);
  },

  submitWork: async (campaignId: string, influencerId: string, submissions: ContentSubmission[]) => {
    await update(ref(database, `applications/${campaignId}/${influencerId}`), { 
      submissions,
      status: 'COMPLETED' 
    });
  },

  // Legacy method for backward compatibility
  submitContent: async (campaignId: string, influencerId: string, contentLink: string, proofLink?: string) => {
    const submissions: ContentSubmission[] = [
      {
        id: Date.now().toString(),
        type: 'LINK',
        platform: 'Legacy',
        url: contentLink,
        submittedAt: new Date().toISOString()
      }
    ];
    if (proofLink) {
      submissions.push({
        id: (Date.now() + 1).toString(),
        type: 'LINK',
        platform: 'Proof',
        url: proofLink,
        submittedAt: new Date().toISOString()
      });
    }
    await db.submitWork(campaignId, influencerId, submissions);
  },

  // --- BLOGS ---

  createBlog: async (title: string, content: string, excerpt: string, image: string, status: 'DRAFT' | 'PUBLISHED') => {
    const blogRef = push(ref(database, 'blogs'));
    // Simple slug generator
    const slug = title.toLowerCase()
      .replace(/[^\w\s-]/g, '') // Remove non-word chars
      .replace(/[\s_-]+/g, '-') // Replace spaces with -
      .replace(/^-+|-+$/g, ''); // Trim -
    
    const newBlog: BlogPost = {
      id: blogRef.key!,
      title,
      slug,
      content,
      excerpt,
      image,
      status,
      createdAt: new Date().toISOString(),
      publishedAt: status === 'PUBLISHED' ? new Date().toISOString() : undefined
    };
    await set(blogRef, newBlog);
  },

  updateBlog: async (blogId: string, updates: Partial<BlogPost>) => {
    if (updates.status === 'PUBLISHED' && !updates.publishedAt) {
      updates.publishedAt = new Date().toISOString();
    }
    if (updates.title) {
       updates.slug = updates.title.toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }
    await update(ref(database, `blogs/${blogId}`), updates);
  },

  deleteBlog: async (blogId: string) => {
    await remove(ref(database, `blogs/${blogId}`));
  },

  subscribeToBlogs: (callback: (blogs: BlogPost[]) => void) => {
    const blogsRef = ref(database, 'blogs');
    return onValue(blogsRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) as BlogPost[] : [];
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(list);
    }, (error) => {
      if ((error as any).code !== 'PERMISSION_DENIED') {
        console.error("Error subscribing to blogs:", error);
      }
      callback([]);
    });
  },

  getBlog: async (blogId: string): Promise<BlogPost | null> => {
    try {
      const snapshot = await get(ref(database, `blogs/${blogId}`));
      return snapshot.exists() ? snapshot.val() : null;
    } catch (e) {
      console.error("Error fetching blog:", e);
      return null;
    }
  },

  // --- SMM ---

  subscribeToServices: (callback: (services: SmmService[]) => void) => {
    const servicesRef = ref(database, 'services');
    return onValue(servicesRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) as SmmService[] : [];
      callback(list);
    }, (error) => {
      if ((error as any).code !== 'PERMISSION_DENIED') {
        console.error("Error subscribing to services:", error);
      }
      callback([]);
    });
  },
  
  addService: async (name: string, category: string, pricePer1k: number) => {
    const newRef = push(ref(database, 'services'));
    const newService: SmmService = {
      id: newRef.key!,
      name,
      category,
      pricePer1k,
      isActive: true
    };
    await set(newRef, newService);
  },

  toggleServiceStatus: async (serviceId: string, isActive: boolean) => {
    await update(ref(database, `services/${serviceId}`), { isActive });
  },

  subscribeToOrders: (callback: (orders: SmmOrder[]) => void) => {
    const ordersRef = ref(database, 'orders');
    return onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) as SmmOrder[] : [];
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(list);
    }, (error) => {
      if ((error as any).code !== 'PERMISSION_DENIED') {
        console.error("Error subscribing to orders:", error);
      }
      callback([]);
    });
  },

  placeOrder: async (userId: string, serviceId: string, quantity: number, link: string) => {
    const serviceSnap = await get(ref(database, `services/${serviceId}`));
    const service = serviceSnap.val() as SmmService;
    const cost = (service.pricePer1k * quantity) / 1000;
    
    const userSnap = await get(ref(database, `users/${userId}`));
    
    const orderRef = push(ref(database, 'orders'));
    const newOrder: SmmOrder = {
      id: orderRef.key!,
      userId,
      userEmail: userSnap.val().email,
      serviceId,
      serviceName: service.name,
      link,
      quantity,
      cost,
      status: OrderStatus.PENDING,
      createdAt: new Date().toISOString()
    };
    await set(orderRef, newOrder);
  },

  updateOrderStatus: async (orderId: string, status: OrderStatus) => {
    await update(ref(database, `orders/${orderId}`), { status });
  },

  updateOrderDetails: async (orderId: string, updates: Partial<SmmOrder>) => {
    await update(ref(database, `orders/${orderId}`), updates);
  },

  cancelAndRefundOrder: async (orderId: string, userId: string, amount: number) => {
    await update(ref(database, `orders/${orderId}`), { status: OrderStatus.CANCELLED });
  },

  // --- SETTINGS ---

  subscribeToSettings: (callback: (settings: PlatformSettings) => void) => {
    const settingsRef = ref(database, 'settings');
    return onValue(settingsRef, (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.val());
      } else {
        callback({ allowRegistration: true, maintenanceMode: false });
      }
    }, (error) => {
      if ((error as any).code !== 'PERMISSION_DENIED') {
        console.error("Error subscribing to settings:", error);
      }
      callback({ allowRegistration: true, maintenanceMode: false });
    });
  },
  
  updateSettings: async (settings: PlatformSettings) => {
    await set(ref(database, 'settings'), settings);
  }
};
