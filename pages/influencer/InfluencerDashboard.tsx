import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { Campaign, Application, ContentSubmission, User, ChatSession } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { uploadScreenshot } from '../../services/imgbb';
import { 
  Briefcase, Search, CheckCircle, User as UserIcon, 
  Instagram, Youtube, Globe, AlertTriangle, Link as LinkIcon, X, Upload, MapPin, Filter, Save, BadgeCheck, Loader2, MessageSquare, Share2, Rocket, Award, Info
} from 'lucide-react';
import VerificationBadge from '../../components/VerificationBadge';
import PartnerBadge from '../../components/PartnerBadge';
import ChatWindow from '../../components/ChatWindow';

type Tab = 'OVERVIEW' | 'FIND_WORK' | 'MY_JOBS' | 'PROFILE' | 'MESSAGES';

const NICHE_OPTIONS = ['Fashion', 'Beauty', 'Tech', 'Food', 'Fitness', 'Lifestyle', 'Education', 'Finance', 'Gaming'];
const CONTENT_TYPES = ['Reels', 'Posts', 'Stories', 'Reviews', 'Shorts'];
const LANGUAGES = ['Hindi', 'English', 'Hinglish', 'Regional'];

export default function InfluencerDashboard() {
  const { user, formatPrice } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('OVERVIEW');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [myApplications, setMyApplications] = useState<Application[]>([]);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  
  // PROFILE STATE
  const [profileForm, setProfileForm] = useState<Partial<User>>({});
  const [profileMsg, setProfileMsg] = useState('');
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [missingFieldHint, setMissingFieldHint] = useState('');

  // Content Submission State
  const [submitCampaignId, setSubmitCampaignId] = useState<string | null>(null);
  const [submissionForms, setSubmissionForms] = useState<ContentSubmission[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  // Partner Request State
  const [partnerRequestLoading, setPartnerRequestLoading] = useState(false);

  // Filters
  const [filters, setFilters] = useState({
      platform: '',
      category: '',
      location: ''
  });

  useEffect(() => {
    if(!user) return;
    
    // Initialize Profile Form
    setProfileForm({ 
        name: user.name,
        username: user.username || '',
        email: user.email,
        whatsapp: user.whatsapp || '',
        
        instagram: user.instagram || '',
        instagramLink: user.instagramLink || '',
        followers: user.followers || 0,
        
        youtubeLink: user.youtubeLink || '',
        facebookLink: user.facebookLink || '',
        twitterLink: user.twitterLink || '',
        
        niche: user.niche || '',
        contentTypes: user.contentTypes || [],
        
        city: user.city || '',
        state: user.state || '',
        country: user.country || 'India',
        languages: user.languages || []
    });

    calculateCompletion(user);
    
    // Subscribe to data
    const unsubCamps = db.subscribeToCampaigns(setCampaigns);
    // Filter apps for THIS user
    const unsubApps = db.subscribeToAllApplications(all => {
        const myApps = all.filter(a => a.influencerId === user.id);
        setMyApplications(myApps);
    });
    const unsubChats = db.subscribeToChats(user.id, setChats);
    
    return () => { unsubCamps(); unsubApps(); unsubChats(); };
  }, [user]);

  // Calculate Profile Completion
  const calculateCompletion = (u: any) => {
      const requiredFields = [
          'name', 'username', 'whatsapp', 'instagram', 'instagramLink', 'followers', 
          'niche', 'city', 'state'
      ];
      const filled = requiredFields.filter(field => u[field] && u[field].toString().length > 0);
      
      // Arrays
      let arrayPoints = 0;
      if (u.contentTypes && u.contentTypes.length > 0) arrayPoints++;
      if (u.languages && u.languages.length > 0) arrayPoints++;
      
      const totalPoints = requiredFields.length + 2;
      const score = Math.round(((filled.length + arrayPoints) / totalPoints) * 100);
      
      setProfileCompletion(score);

      // Determine Hint
      if (!u.whatsapp) setMissingFieldHint("Action Required: Add WhatsApp Number to Apply.");
      else if (!u.instagram) setMissingFieldHint("Add Instagram Username to get listed.");
      else if (!u.followers) setMissingFieldHint("Add Follower count to match campaigns.");
      else if (!u.niche) setMissingFieldHint("Select your Niche to see relevant jobs.");
      else if (score < 100) setMissingFieldHint("Complete your profile to increase trust.");
      else setMissingFieldHint("Profile Complete! You are ready to earn.");
  };

  // Handle opening submission modal & Generating required fields
  useEffect(() => {
    if (submitCampaignId) {
        const app = myApplications.find(a => a.campaignId === submitCampaignId);
        const campaign = campaigns.find(c => c.id === submitCampaignId);
        
        if (app && campaign) {
            if (app.submissions && app.submissions.length > 0) {
                setSubmissionForms(app.submissions);
            } else {
                const generatedForms: ContentSubmission[] = [];
                campaign.deliverables?.forEach(del => {
                    for(let i=0; i < del.count; i++) {
                        generatedForms.push({
                            id: `${del.id}_${i}`,
                            type: 'LINK',
                            platform: `${del.platform} ${del.contentType}`,
                            url: '',
                            submittedAt: new Date().toISOString(),
                            deliverableId: del.id
                        });
                    }
                });

                if(campaign.campaignType === 'ECOMMERCE_REVIEW') {
                    generatedForms.push({
                        id: 'product_proof',
                        type: 'LINK', 
                        platform: 'Product/Review Proof Link',
                        url: '',
                        submittedAt: new Date().toISOString()
                    });
                }
                
                setSubmissionForms(generatedForms);
            }
        }
    }
  }, [submitCampaignId, myApplications, campaigns]);

  const activeCampaigns = campaigns.filter(c => {
      const isApproved = c.status === 'APPROVED';
      const matchPlatform = filters.platform ? c.platform?.includes(filters.platform) : true;
      const matchCategory = filters.category ? c.targetNiches?.includes(filters.category) : true;
      const matchLocation = filters.location ? c.targetCities?.includes(filters.location) : true;
      return isApproved && matchPlatform && matchCategory && matchLocation;
  });

  const handleApply = async (id: string) => {
      if(!user) return;
      if (!user.whatsapp || user.whatsapp.length < 10) {
          if(window.confirm("Please add your WhatsApp number to apply for campaigns.\n\nClick OK to go to Profile and add it now.")) {
              setSelectedCampaign(null);
              setActiveTab('PROFILE');
          }
          return;
      }

      try {
          if (myApplications.some(a => a.campaignId === id)) {
              alert("You have already applied!");
              return;
          }

          if(confirm("Confirm application? Make sure you meet all criteria.")) {
              await db.applyToCampaign(id, user.id);
              setSelectedCampaign(null); 
              alert("Applied successfully! Check 'My Jobs' for status.");
              setActiveTab('MY_JOBS');
          }
      } catch (err: any) {
          alert(err.message); 
      }
  };

  const updateSubmissionField = (id: string, value: string) => {
      setSubmissionForms(forms => forms.map(f => f.id === id ? { ...f, url: value } : f));
  };

  const handleFileUpload = async (id: string, file: File) => {
      try {
          setUploadingId(id);
          const url = await uploadScreenshot(file);
          updateSubmissionField(id, url);
      } catch (err: any) {
          alert("Upload failed: " + err.message);
      } finally {
          setUploadingId(null);
      }
  };

  const finalizeSubmission = async () => {
      if (!user || !submitCampaignId) return;
      const emptyFields = submissionForms.filter(f => !f.url);
      if (emptyFields.length > 0) {
          alert(`Please fill in all proof fields. Missing: ${emptyFields.map(f => f.platform).join(', ')}`);
          return;
      }

      if (confirm("Submit these proofs to the brand? This cannot be undone.")) {
          setIsSubmitting(true);
          try {
            await db.submitWork(submitCampaignId, user.id, submissionForms);
            setSubmitCampaignId(null);
            alert("Work submitted successfully! Pending Brand Approval.");
          } catch(e) {
             alert("Error submitting work. Please try again.");
          } finally {
             setIsSubmitting(false);
          }
      }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!user) return;
      if (profileForm.whatsapp && !/^\d{10}$/.test(profileForm.whatsapp)) {
          setProfileMsg('Error: WhatsApp number must be 10 digits.');
          return;
      }
      if (!profileForm.instagram) {
          setProfileMsg('Error: Instagram Username is required.');
          return;
      }

      setProfileMsg('');
      try {
          await db.updateUserProfile(user.id, profileForm);
          setProfileMsg('Success: Profile updated successfully!');
          calculateCompletion(profileForm);
          setTimeout(() => setProfileMsg(''), 3000);
      } catch (err: any) {
          setProfileMsg('Error updating profile: ' + err.message);
      }
  };

  const toggleSelection = (field: 'contentTypes' | 'languages', value: string) => {
      const current = profileForm[field] || [];
      if (current.includes(value)) {
          setProfileForm({ ...profileForm, [field]: current.filter(v => v !== value) });
      } else {
          setProfileForm({ ...profileForm, [field]: [...current, value] });
      }
  };

  const shareReferral = (e?: React.MouseEvent) => {
      if(e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (!user) return;
      const refLink = `${window.location.origin}/#/register?ref=${user.id}`;
      const message = `🚀 I’m growing on FameUpMedia – a creator platform for brand deals\n\nIf you’re a creator, join using my invite link:\n👉 ${refLink}\n\nCreators who join early get verified & access paid campaigns.\nLimited early access 🔥`;
      const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
  };

  const handlePartnerRequest = async () => {
      console.log("Partner Request Initiated"); // Debug for production
      
      if (!user) return;
      
      if (window.confirm("Have you added 'Partner @FameUpMedia' to your Instagram bio?\n\nAdmin will verify this before approving.")) {
          setPartnerRequestLoading(true);
          try {
              console.log("Submitting Partner Request...");
              await db.submitPartnerRequest(user.id);
              console.log("Partner Request Submitted");
              alert("Partner Badge Request Submitted! Admin will review shortly.");
          } catch (err: any) {
              console.error("Partner Request Error:", err);
              alert(err.message);
          } finally {
              setPartnerRequestLoading(false);
          }
      }
  };

  const hasApplied = (campId: string) => myApplications.some(a => a.campaignId === campId);

  const uniquePlatforms = Array.from(new Set(campaigns.flatMap(c => c.platform || [])));
  const uniqueNiches = Array.from(new Set(campaigns.flatMap(c => c.targetNiches || [])));
  const uniqueLocations = Array.from(new Set(campaigns.flatMap(c => c.targetCities || [])));

  // Referral Progress
  const referralCount = user?.referralCount || 0;
  const referralTarget = 10;
  const partnerStatus = user?.partnerStatus || 'IDLE';
  const partnerRevoked = user?.partnerRevoked || false;

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto pb-20">
        <div className="bg-white rounded-xl shadow-sm border p-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
                <h2 className="text-2xl font-bold flex items-center">
                    Hello, {user?.name}
                    {user?.isVerified && <VerificationBadge className="w-5 h-5 ml-2" />}
                    {user?.partnerStatus === 'APPROVED' && <PartnerBadge className="w-5 h-5 ml-2" />}
                </h2>
                <p className="text-gray-500 text-sm">Welcome back.</p>
            </div>
        </div>

        {/* REFERRAL & PARTNER CARD */}
        {activeTab === 'OVERVIEW' && (
            <div className="bg-gradient-to-r from-gray-900 to-indigo-900 rounded-xl p-6 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
                
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                            <Rocket className="w-6 h-6 text-yellow-400"/>
                            <h3 className="text-xl font-bold text-yellow-400">Viral Partner Program</h3>
                        </div>
                        
                        <div className="mb-4 space-y-2">
                            <p className="text-indigo-100 text-sm">
                                Unlock the Gold Badge by completing these 2 steps:
                            </p>
                            <ul className="text-sm space-y-1">
                                <li className={`flex items-center ${referralCount >= 10 ? 'text-green-400 font-bold' : 'text-gray-300'}`}>
                                    <CheckCircle className="w-4 h-4 mr-2" /> Refer 10 Creators
                                </li>
                                <li className="flex items-center text-gray-300">
                                    <Info className="w-4 h-4 mr-2" /> Add "Partner @FameUpMedia" to Instagram Bio
                                </li>
                            </ul>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-gray-700 rounded-full h-3 mb-2 max-w-md">
                            <div 
                                className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-1000" 
                                style={{width: `${Math.min((referralCount / referralTarget) * 100, 100)}%`}}
                            ></div>
                        </div>
                        <p className="text-xs text-gray-400 font-mono mb-4">{referralCount} / {referralTarget} Creators Joined</p>

                        {/* Partner Badge Logic */}
                        {(partnerStatus === 'IDLE' || partnerStatus === 'REJECTED' || partnerStatus === 'REVOKED') && (
                            <div className="bg-white/10 p-3 rounded-lg border border-white/20 mb-3 max-w-md">
                                {partnerRevoked && (
                                    <div className="text-red-400 text-xs font-bold mb-2 flex items-center">
                                        <AlertTriangle className="w-3 h-3 mr-1"/> Badge was revoked. You may re-apply if eligible.
                                    </div>
                                )}
                                {referralCount >= 10 ? (
                                    <button 
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handlePartnerRequest();
                                        }}
                                        disabled={partnerRequestLoading}
                                        className="bg-yellow-500 hover:bg-yellow-600 text-black px-4 py-2 rounded font-bold text-sm w-full transition-colors flex items-center justify-center"
                                    >
                                        <Award className="w-4 h-4 mr-2"/>
                                        {partnerRequestLoading ? 'Requesting...' : 'Request Partner Badge'}
                                    </button>
                                ) : (
                                    <button disabled className="bg-gray-600 text-gray-300 px-4 py-2 rounded font-bold text-sm w-full cursor-not-allowed">
                                        Reach 10 Referrals to Unlock
                                    </button>
                                )}
                            </div>
                        )}
                        {partnerStatus === 'PENDING' && (
                            <div className="text-yellow-400 text-sm font-bold bg-white/10 p-2 rounded inline-block border border-yellow-500/30">
                                Status: Pending Admin Review
                            </div>
                        )}
                        {partnerStatus === 'APPROVED' && (
                            <div className="text-green-400 text-sm font-bold bg-white/10 p-2 rounded inline-block flex items-center border border-green-500/30">
                                <PartnerBadge className="w-5 h-5 mr-2" /> Official Partner Active
                            </div>
                        )}
                    </div>

                    <button 
                        type="button"
                        onClick={shareReferral}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-full font-bold shadow-lg flex items-center transition-transform hover:scale-105 active:scale-95 whitespace-nowrap"
                    >
                        <Share2 className="w-5 h-5 mr-2" /> Invite on WhatsApp
                    </button>
                </div>
            </div>
        )}

        {/* NAVIGATION TABS */}
        <div className="flex overflow-x-auto border-b bg-white rounded-t-xl sticky top-0 z-10 no-scrollbar">
            {[{id:'OVERVIEW', icon:Briefcase}, {id:'FIND_WORK', icon:Search}, {id:'MY_JOBS', icon:CheckCircle}, {id:'MESSAGES', icon:MessageSquare}, {id:'PROFILE', icon:UserIcon}].map(t => (
                <button key={t.id} onClick={()=>setActiveTab(t.id as Tab)} className={`flex-shrink-0 px-6 py-4 text-sm font-medium border-b-2 flex items-center ${activeTab===t.id ? 'border-indigo-600 text-indigo-600 bg-indigo-50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                    <t.icon className="w-4 h-4 mr-2"/> {t.id.replace('_', ' ')}
                </button>
            ))}
        </div>

        {/* TAB CONTENT */}
        <div className="min-h-[400px]">
            {/* OVERVIEW */}
            {activeTab === 'OVERVIEW' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div className="bg-white p-6 rounded-xl border shadow-sm flex flex-col justify-between">
                        <div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Find New Work</h3>
                            <p className="text-gray-500 mb-6">Browse active campaigns and start earning today.</p>
                        </div>
                        <button onClick={() => setActiveTab('FIND_WORK')} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold self-start hover:bg-indigo-700 transition-colors">Browse Campaigns</button>
                    </div>
                    <div className="bg-white p-6 rounded-xl border shadow-sm">
                        <h3 className="font-bold text-gray-800 mb-4">Active Jobs</h3>
                        {myApplications.filter(a => a.status === 'ACCEPTED').length === 0 ? <p className="text-gray-400 italic">No active jobs. Apply to some!</p> : 
                        myApplications.filter(a => a.status === 'ACCEPTED').map(a => (
                            <div key={a.id} className="flex justify-between items-center py-3 border-b last:border-0">
                                <span className="font-medium truncate pr-4 text-gray-700">{campaigns.find(c=>c.id===a.campaignId)?.title || 'Unknown Campaign'}</span>
                                <button onClick={()=>setActiveTab('MY_JOBS')} className="text-indigo-600 text-xs font-bold whitespace-nowrap px-3 py-1 bg-indigo-50 rounded hover:bg-indigo-100">View</button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* FIND WORK */}
            {activeTab === 'FIND_WORK' && (
                <div className="space-y-4">
                    <div className="bg-white p-4 rounded-xl border shadow-sm flex flex-col md:flex-row gap-4 items-center">
                        <div className="flex items-center text-gray-500 font-bold text-sm"><Filter className="w-4 h-4 mr-2"/> Filters:</div>
                        <select className="border p-2 rounded text-sm w-full md:w-auto outline-none focus:ring-1 focus:ring-indigo-500" value={filters.platform} onChange={e => setFilters({...filters, platform: e.target.value})}>
                            <option value="">All Platforms</option>
                            {uniquePlatforms.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                        <select className="border p-2 rounded text-sm w-full md:w-auto outline-none focus:ring-1 focus:ring-indigo-500" value={filters.category} onChange={e => setFilters({...filters, category: e.target.value})}>
                            <option value="">All Categories</option>
                            {uniqueNiches.map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                        <select className="border p-2 rounded text-sm w-full md:w-auto outline-none focus:ring-1 focus:ring-indigo-500" value={filters.location} onChange={e => setFilters({...filters, location: e.target.value})}>
                            <option value="">All Locations</option>
                            {uniqueLocations.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                        {(filters.platform || filters.category || filters.location) && (
                            <button onClick={() => setFilters({platform:'', category:'', location:''})} className="text-red-500 text-xs font-bold hover:underline">Clear</button>
                        )}
                    </div>

                    <div className="grid gap-4">
                        {activeCampaigns.map(c => {
                            const applied = hasApplied(c.id);
                            return (
                                <div key={c.id} className="bg-white p-5 rounded-xl border hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between md:items-center gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-bold text-lg text-gray-900">{c.title}</h3>
                                            {applied && <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded font-bold flex items-center"><CheckCircle className="w-3 h-3 mr-1"/> Applied</span>}
                                        </div>
                                        <div className="flex flex-wrap gap-2 text-sm text-gray-500 mb-2">
                                            <span className="bg-gray-100 px-2 py-0.5 rounded text-xs border uppercase font-semibold">{c.campaignType === 'ECOMMERCE_REVIEW' ? 'Review' : 'Collab'}</span>
                                            {(c.targetCities || []).slice(0, 3).map(city => (
                                                <span key={city} className="flex items-center bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs border border-blue-100"><MapPin className="w-3 h-3 mr-1"/>{city}</span>
                                            ))}
                                            {(c.platform || []).map(p => (
                                                 <span key={p} className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs border border-indigo-100">{p}</span>
                                            ))}
                                        </div>
                                        <p className="text-sm text-gray-500 line-clamp-2">{c.description || c.campaignObjective}</p>
                                    </div>
                                    <div className="text-left md:text-right flex flex-row md:flex-col justify-between items-center md:items-end gap-2 border-t md:border-t-0 pt-3 md:pt-0">
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase font-bold">Payout</p>
                                            <p className="text-xl font-bold text-green-600">{formatPrice(c.payoutPerInfluencer)}</p>
                                        </div>
                                        <button onClick={() => setSelectedCampaign(c)} className="text-sm bg-indigo-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-indigo-700 shadow-sm whitespace-nowrap">
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                        {activeCampaigns.length === 0 && (
                            <div className="text-center py-16 bg-white rounded-xl border border-dashed">
                                <p className="text-gray-400 mb-2">No active campaigns match your filters.</p>
                                <button onClick={() => setFilters({platform:'', category:'', location:''})} className="text-indigo-600 font-bold hover:underline">Clear Filters</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* MY JOBS */}
            {activeTab === 'MY_JOBS' && (
                <div className="space-y-4">
                    {myApplications.length === 0 && <p className="text-center text-gray-400 py-10">You haven't applied to any campaigns yet.</p>}
                    {myApplications.map(app => {
                        const c = campaigns.find(cmp => cmp.id === app.campaignId);
                        if (!c) return null;

                        return (
                            <div key={app.id} className="bg-white rounded-xl border p-5 shadow-sm">
                                <div className="flex justify-between items-start mb-4 border-b pb-3">
                                    <div>
                                        <h4 className="font-bold text-lg">{c.title}</h4>
                                        <p className="text-xs text-gray-500 mt-1">{c.campaignType} • {formatPrice(c.payoutPerInfluencer)}</p>
                                    </div>
                                    <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${app.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-700' : app.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-gray-100'}`}>{app.status}</span>
                                </div>
                                
                                {(app.status === 'ACCEPTED' || app.status === 'CHANGES_REQUESTED') && (
                                    <button onClick={() => setSubmitCampaignId(c.id)} className="w-full bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center">
                                        {app.status === 'CHANGES_REQUESTED' ? 'Fix Submission' : 'Submit Content / Proof'}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* MESSAGES */}
            {activeTab === 'MESSAGES' && (
                <div className="h-[calc(100vh-150px)] bg-white rounded-xl border border-gray-200 flex overflow-hidden">
                    {user && user.isVerified ? (
                        <>
                            <div className="w-1/3 border-r bg-gray-50 overflow-y-auto">
                                {chats.map(chat => {
                                    const otherId = chat.participants.find(id => id !== user.id);
                                    return (
                                        <div key={chat.id} onClick={() => setSelectedChatId(chat.id)} className={`p-4 border-b cursor-pointer hover:bg-white transition-colors ${selectedChatId === chat.id ? 'bg-white border-l-4 border-l-indigo-600' : ''}`}>
                                            <h4 className="font-bold text-sm text-gray-900">{chat.participantNames[otherId!] || 'User'}</h4>
                                            <p className="text-xs text-gray-500 truncate mt-1">{chat.lastMessage}</p>
                                        </div>
                                    );
                                })}
                                {chats.length === 0 && <p className="p-4 text-xs text-gray-400 text-center">No active chats. Wait for brands to contact you.</p>}
                            </div>
                            <div className="flex-1">
                                {selectedChatId ? (
                                    <ChatWindow 
                                        chatId={selectedChatId} 
                                        currentUser={user} 
                                        isVerified={user.isVerified || false}
                                        recipientName={chats.find(c => c.id === selectedChatId)?.participantNames[chats.find(c => c.id === selectedChatId)?.participants.find(id => id !== user.id)!] || 'Chat'}
                                    />
                                ) : (
                                    <div className="h-full flex items-center justify-center text-gray-400">Select a chat to start messaging</div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="w-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-white to-gray-50">
                            <BadgeCheck className="w-16 h-16 text-indigo-200 mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Verified Only Feature</h3>
                            <p className="text-gray-500 max-w-md mb-6">Real-time messaging with brands is exclusive to Verified Influencers. Get verified to unlock chat and increase your deal flow.</p>
                            <div className="flex gap-3">
                               <button onClick={shareReferral} className="bg-indigo-600 text-white px-6 py-2 rounded-full font-bold shadow-md hover:bg-indigo-700">Refer & Unlock (Free)</button>
                            </div>
                        </div>
                    )}
                </div>
            )}

             {/* PROFILE */}
             {activeTab === 'PROFILE' && (
                <div className="max-w-4xl mx-auto space-y-6">
                    {/* Completion Card */}
                    <div className="bg-white p-6 rounded-xl border shadow-sm">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="font-bold text-lg text-gray-800">Profile Status</h3>
                            <span className={`font-bold text-lg ${profileCompletion === 100 ? 'text-green-600' : 'text-orange-500'}`}>{profileCompletion}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                            <div className={`h-2.5 rounded-full ${profileCompletion === 100 ? 'bg-green-600' : 'bg-indigo-600'}`} style={{ width: `${profileCompletion}%` }}></div>
                        </div>
                        <p className="text-sm text-gray-500 font-bold text-indigo-600">{missingFieldHint}</p>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                        {/* SECTION 1: BASIC INFO */}
                        <div className="bg-white p-6 rounded-xl border shadow-sm">
                            <h4 className="font-bold text-gray-800 border-b pb-2 mb-4">1. Basic Details</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Full Name</label>
                                    <input className="w-full border p-2 rounded focus:ring-indigo-500 outline-none" value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Platform Username</label>
                                    <input className="w-full border p-2 rounded focus:ring-indigo-500 outline-none" value={profileForm.username} onChange={e => setProfileForm({...profileForm, username: e.target.value})} placeholder="@username" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Email ID (Read Only)</label>
                                    <input className="w-full border p-2 rounded bg-gray-100 text-gray-500" value={profileForm.email} disabled />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">WhatsApp Number (Required for jobs)</label>
                                    <input className="w-full border p-2 rounded focus:ring-indigo-500 outline-none" value={profileForm.whatsapp} onChange={e => setProfileForm({...profileForm, whatsapp: e.target.value.replace(/\D/g,'').slice(0,10)})} placeholder="10-digit number" />
                                </div>
                            </div>
                        </div>

                        {/* SECTION 2: SOCIAL MEDIA */}
                        <div className="bg-white p-6 rounded-xl border shadow-sm">
                            <h4 className="font-bold text-gray-800 border-b pb-2 mb-4 flex items-center">
                                2. Social Media Details 
                                <span className="text-red-500 text-xs ml-2 font-normal">* Instagram is Mandatory</span>
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Instagram */}
                                <div className="p-4 bg-pink-50 rounded-lg border border-pink-100 space-y-3">
                                    <div className="flex items-center text-pink-700 font-bold"><Instagram className="w-4 h-4 mr-2"/> Instagram</div>
                                    <input className="w-full border p-2 rounded text-sm" placeholder="Username (e.g. im_influencer)" value={profileForm.instagram} onChange={e => setProfileForm({...profileForm, instagram: e.target.value})} />
                                    <input className="w-full border p-2 rounded text-sm" placeholder="Profile Link (https://...)" value={profileForm.instagramLink} onChange={e => setProfileForm({...profileForm, instagramLink: e.target.value})} />
                                    <input type="number" className="w-full border p-2 rounded text-sm" placeholder="Followers Count" value={profileForm.followers} onChange={e => setProfileForm({...profileForm, followers: Number(e.target.value)})} />
                                </div>

                                {/* YouTube */}
                                <div className="p-4 bg-red-50 rounded-lg border border-red-100 space-y-3">
                                    <div className="flex items-center text-red-700 font-bold"><Youtube className="w-4 h-4 mr-2"/> YouTube (Optional)</div>
                                    <input className="w-full border p-2 rounded text-sm" placeholder="Channel Link" value={profileForm.youtubeLink} onChange={e => setProfileForm({...profileForm, youtubeLink: e.target.value})} />
                                </div>

                                {/* Others */}
                                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 space-y-3">
                                    <div className="flex items-center text-blue-700 font-bold"><Globe className="w-4 h-4 mr-2"/> Others (Optional)</div>
                                    <input className="w-full border p-2 rounded text-sm" placeholder="Facebook Link" value={profileForm.facebookLink} onChange={e => setProfileForm({...profileForm, facebookLink: e.target.value})} />
                                    <input className="w-full border p-2 rounded text-sm" placeholder="X (Twitter) Link" value={profileForm.twitterLink} onChange={e => setProfileForm({...profileForm, twitterLink: e.target.value})} />
                                </div>
                            </div>
                        </div>

                        {/* SECTION 3: NICHE & CONTENT */}
                        <div className="bg-white p-6 rounded-xl border shadow-sm">
                            <h4 className="font-bold text-gray-800 border-b pb-2 mb-4">3. Professional Details</h4>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Primary Niche</label>
                                    <select className="w-full border p-2 rounded focus:ring-indigo-500 outline-none" value={profileForm.niche} onChange={e => setProfileForm({...profileForm, niche: e.target.value})}>
                                        <option value="">-- Select Niche --</option>
                                        {NICHE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase">Content Types You Create</label>
                                    <div className="flex flex-wrap gap-2">
                                        {CONTENT_TYPES.map(type => (
                                            <button 
                                                type="button"
                                                key={type}
                                                onClick={() => toggleSelection('contentTypes', type)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${profileForm.contentTypes?.includes(type) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 4: LOCATION */}
                        <div className="bg-white p-6 rounded-xl border shadow-sm">
                            <h4 className="font-bold text-gray-800 border-b pb-2 mb-4">4. Location & Language</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">City</label>
                                    <input className="w-full border p-2 rounded" value={profileForm.city} onChange={e => setProfileForm({...profileForm, city: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">State</label>
                                    <input className="w-full border p-2 rounded" value={profileForm.state} onChange={e => setProfileForm({...profileForm, state: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Country</label>
                                    <input className="w-full border p-2 rounded bg-gray-50" value={profileForm.country} disabled />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-2 uppercase">Preferred Languages</label>
                                <div className="flex flex-wrap gap-2">
                                    {LANGUAGES.map(lang => (
                                        <button 
                                            type="button"
                                            key={lang}
                                            onClick={() => toggleSelection('languages', lang)}
                                            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${profileForm.languages?.includes(lang) ? 'bg-green-600 text-white border-green-600' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                                        >
                                            {lang}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* ACTION BAR */}
                        <div className="flex items-center justify-between pt-4">
                            <span className={`text-sm font-bold ${profileMsg.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>{profileMsg}</span>
                            <button type="submit" className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-md flex items-center">
                                <Save className="w-5 h-5 mr-2" /> Save Profile
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>

        {/* CAMPAIGN DETAILS MODAL */}
        {selectedCampaign && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm animate-fade-in">
                <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl relative flex flex-col">
                    <div className="p-6 border-b sticky top-0 bg-white z-10 flex justify-between items-start">
                        <div>
                             <h2 className="text-xl font-bold text-gray-900 leading-tight">{selectedCampaign.title}</h2>
                             <p className="text-sm text-gray-500 mt-1">{selectedCampaign.campaignType}</p>
                        </div>
                        <button onClick={()=>setSelectedCampaign(null)} className="p-1 hover:bg-gray-100 rounded-full"><X className="w-6 h-6 text-gray-500"/></button>
                    </div>
                    <div className="p-6 space-y-6 overflow-y-auto">
                        <div className="space-y-4">
                            <div>
                                <h4 className="font-bold text-gray-900 text-sm">Description</h4>
                                <p className="text-sm text-gray-600 mt-1">{selectedCampaign.description}</p>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900 text-sm">Guidelines</h4>
                                <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{selectedCampaign.guidelines}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                {(selectedCampaign.dos || []).length > 0 && (
                                    <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                                        <h5 className="font-bold text-green-800 text-xs mb-2">DO's</h5>
                                        <ul className="list-disc pl-4 text-xs text-green-700 space-y-1">
                                            {selectedCampaign.dos?.map((d, i) => <li key={i}>{d}</li>)}
                                        </ul>
                                    </div>
                                )}
                                {(selectedCampaign.donts || []).length > 0 && (
                                    <div className="bg-red-50 p-3 rounded-lg border border-red-100">
                                        <h5 className="font-bold text-red-800 text-xs mb-2">DON'Ts</h5>
                                        <ul className="list-disc pl-4 text-xs text-red-700 space-y-1">
                                            {selectedCampaign.donts?.map((d, i) => <li key={i}>{d}</li>)}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                            <h3 className="font-bold text-indigo-900 mb-3 text-sm uppercase tracking-wide">Required Deliverables</h3>
                            <div className="space-y-2">
                                {(selectedCampaign.deliverables || []).map((d, i) => (
                                    <div key={i} className="flex justify-between items-center bg-white p-3 rounded-lg border border-indigo-100 shadow-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs font-bold">{d.platform}</span>
                                            <span className="font-medium text-gray-900">{d.contentType}</span>
                                        </div>
                                        <span className="font-bold text-gray-900">x{d.count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-green-50 p-4 rounded-xl border border-green-100 flex justify-between items-center">
                            <div><p className="text-xs text-green-800 uppercase font-bold tracking-wide">Your Payout</p><p className="text-3xl font-bold text-green-700">{formatPrice(selectedCampaign.payoutPerInfluencer)}</p></div>
                        </div>
                    </div>
                    <div className="p-4 border-t bg-gray-50 sticky bottom-0 flex gap-3">
                        <button onClick={()=>setSelectedCampaign(null)} className="flex-1 bg-white border border-gray-300 py-3 rounded-lg font-bold text-gray-700 hover:bg-gray-100">Close</button>
                        {hasApplied(selectedCampaign.id) ? (
                            <button disabled className="flex-1 bg-gray-300 text-gray-500 py-3 rounded-lg font-bold cursor-not-allowed">Already Applied</button>
                        ) : (
                            <button onClick={()=>handleApply(selectedCampaign.id)} className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-md">Apply Now</button>
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* SUBMISSION MODAL - DYNAMIC */}
        {submitCampaignId && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm animate-fade-in">
                <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl relative flex flex-col">
                    <div className="p-5 border-b sticky top-0 bg-white z-10 flex justify-between items-center">
                         <h3 className="font-bold text-lg">Submit Work Proof</h3>
                         <button onClick={()=>setSubmitCampaignId(null)} className="p-1 hover:bg-gray-100 rounded-full"><X className="w-5 h-5 text-gray-500"/></button>
                    </div>

                    <div className="p-6 space-y-6">
                         <p className="text-sm text-gray-500 mb-4 bg-gray-50 p-3 rounded">
                            Please provide the content links as requested. 
                            Ensure all links are public. No screenshots required unless specified.
                         </p>

                         {submissionForms.map((form, idx) => (
                             <div key={idx} className="bg-white border rounded-lg p-4 shadow-sm">
                                 <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                                     <LinkIcon className="w-4 h-4 text-blue-600"/>
                                     {form.platform} <span className="text-red-500">*</span>
                                 </h4>
                                 
                                 <div className="flex gap-2 items-center">
                                     <input 
                                        className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" 
                                        placeholder="Paste content link here..." 
                                        value={form.url}
                                        onChange={e => updateSubmissionField(form.id, e.target.value)}
                                     />
                                     <label className={`cursor-pointer bg-gray-100 p-2 rounded hover:bg-gray-200 border border-gray-300 transition-colors ${uploadingId === form.id ? 'opacity-50 pointer-events-none' : ''}`} title="Upload Screenshot Proof">
                                         {uploadingId === form.id ? <Loader2 className="w-5 h-5 animate-spin text-indigo-600"/> : <Upload className="w-5 h-5 text-gray-600" />}
                                         <input 
                                            type="file" 
                                            accept="image/*" 
                                            className="hidden" 
                                            onChange={(e) => e.target.files && handleFileUpload(form.id, e.target.files[0])} 
                                         />
                                     </label>
                                 </div>
                                 <p className="text-xs text-gray-400 mt-1">Paste link or upload screenshot to auto-fill URL.</p>
                             </div>
                         ))}
                    </div>

                    <div className="p-4 border-t bg-gray-50 sticky bottom-0">
                        <button onClick={finalizeSubmission} disabled={isSubmitting} className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:opacity-70">
                            {isSubmitting ? 'Submitting...' : 'Submit All Proofs'}
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
}