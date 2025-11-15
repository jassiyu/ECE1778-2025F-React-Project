// Service/firebase.ts

import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// ⭐ IMPORTANT: This MUST match your Firebase Console settings.
// You already provided this config and it is correct.
const firebaseConfig = {
  apiKey: "AIzaSyCfSdv_pAd5fj_KKHTmF4RC9QN2GHhfGwg",
  authDomain: "project-db3dd.firebaseapp.com",
  projectId: "project-db3dd",
  storageBucket: "project-db3dd.firebasestorage.app",
  messagingSenderId: "729266635492",
  appId: "1:729266635492:web:f6c64575b987315c89a2f1",
  measurementId: "G-FT5PG11B6V"
};

// 😎 Prevent initializing Firebase multiple times in Expo
const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// ✔ Auth (Used for Login + Sign Up)
export const auth = getAuth(app);

// ✔ Firestore (Used for Backend Integration, storing tasks, sampleTasks)
export const db = getFirestore(app);

// ✔ Storage (Optional: used for uploading images if needed)
export const storage = getStorage(app);

export default app;
