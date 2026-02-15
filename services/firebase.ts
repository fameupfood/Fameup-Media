
import { getApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";

// NEW CONFIGURATION - EXCLUSIVE FOR NEW SITE
export const firebaseConfig = {
  apiKey: "AIzaSyCO3n3nMvH2SkmnpekIIIv_lWqEEVSxses",
  authDomain: "fameupmedia-ea1e5.firebaseapp.com",
  databaseURL: "https://fameupmedia-ea1e5-default-rtdb.firebaseio.com",
  projectId: "fameupmedia-ea1e5",
  storageBucket: "fameupmedia-ea1e5.firebasestorage.app",
  messagingSenderId: "291406167422",
  appId: "1:291406167422:web:9a4391d3fef877cc62072f"
};

// Initialize Firebase using compat API to ensure global firebase namespace is populated for Auth
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Export Auth (Compat)
export const auth = firebase.auth();

// Get the modular app instance (interoperable with compat init)
const app = getApp();

// Export Database, Storage, and Firestore (Modular)
export const db = getDatabase(app);
export const storage = getStorage(app);
export const firestore = getFirestore(app);

export default app;
