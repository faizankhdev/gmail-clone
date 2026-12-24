
import { getApp, getApps, initializeApp } from "firebase/app";

import {
  initializeAuth,
  getAuth,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
} from "firebase/auth";

import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

if (
  !firebaseConfig.apiKey ||
  !firebaseConfig.authDomain ||
  !firebaseConfig.projectId ||
  !firebaseConfig.appId
) {
  throw new Error(
    "Firebase configuration is incomplete. Check your .env.local file."
  );
}

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

function initializeFirebaseAuth() {
  try {
    return initializeAuth(app, {
      persistence: browserLocalPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    return getAuth(app);
  }
}

export const auth = initializeFirebaseAuth();

export const db = getFirestore(app);

export const googleProvider = new GoogleAuthProvider();

googleProvider.addScope(
  "https://www.googleapis.com/auth/gmail.modify"
);

googleProvider.addScope(
  "https://www.googleapis.com/auth/gmail.send"
);

googleProvider.setCustomParameters({
  prompt: "consent",
  access_type: "offline",
});
