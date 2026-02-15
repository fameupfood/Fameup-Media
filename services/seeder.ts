
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/database";
import { firebaseConfig } from "./firebase";
import { UserRole } from "../types";

/**
 * Automatically creates test accounts for QA/Demo purposes.
 * Uses a secondary Firebase App instance to avoid interfering with the main app's Auth state.
 */
export const seedTestAccounts = async () => {
  const secondaryAppName = "seederApp";
  let secondaryApp;
  
  // Reuse existing app or create a new one to handle HMR or multiple calls
  const apps = firebase.apps;
  const existingApp = apps.find(a => a.name === secondaryAppName);
  
  if (existingApp) {
      secondaryApp = existingApp;
  } else {
      secondaryApp = firebase.initializeApp(firebaseConfig, secondaryAppName);
  }

  const auth = secondaryApp.auth();
  const db = secondaryApp.database();

  // IMPORTANT: Use in-memory persistence so we don't overwrite the main app's LocalStorage session
  await auth.setPersistence(firebase.auth.Auth.Persistence.NONE);

  const testUsers = [
    { email: 'admin@test.com', password: 'Admin@123', role: UserRole.ADMIN, name: 'Test Admin', whatsapp: '9999999999' },
    { email: 'brand@test.com', password: 'Brand@123', role: UserRole.BRAND, name: 'Test Brand', whatsapp: '8888888888' },
    { email: 'influencer@test.com', password: 'Influencer@123', role: UserRole.INFLUENCER, name: 'Test Influencer', whatsapp: '7777777777' }
  ];

  console.log("[Seeder] Checking test accounts...");

  for (const u of testUsers) {
    let uid = null;
    try {
      // Attempt to create the user
      const cred = await auth.createUserWithEmailAndPassword(u.email, u.password);
      uid = cred.user?.uid;
      console.log(`[Seeder] Created new ${u.role} account: ${u.email}`);
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        // If user exists, sign in to get their UID to ensure DB profile is up to date
        try {
          const cred = await auth.signInWithEmailAndPassword(u.email, u.password);
          uid = cred.user?.uid;
          // console.log(`[Seeder] Verified existing ${u.role}: ${u.email}`);
        } catch (loginErr) {
          console.warn(`[Seeder] Could not verify ${u.email}. Password might have changed.`, loginErr);
        }
      } else {
        console.error(`[Seeder] Error checking ${u.email}`, error);
      }
    }

    // If we have a UID (either new or existing), enforce the correct profile in DB
    if (uid) {
        // Using compat DB reference syntax
        await db.ref(`users/${uid}`).set({
            id: uid,
            email: u.email,
            name: u.name,
            role: u.role,
            whatsapp: u.whatsapp,
            status: 'approved',
            joinedAt: new Date().toISOString()
        });
        
        // Sign out from the secondary app to keep it clean
        await auth.signOut();
    }
  }
};
