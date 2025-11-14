// Service/firebase.ts
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

// TODO: replace with your real Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCfSdv_pAd5fj_KKHTmF4RC9QN2GHhfGwg",
  authDomain: "project-db3dd.firebaseapp.com",
  projectId: "project-db3dd",
  storageBucket: "project-db3dd.firebasestorage.app",
  messagingSenderId: "729266635492",
  appId: "1:729266635492:web:f6c64575b987315c89a2f1",
  measurementId: "G-FT5PG11B6V"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);