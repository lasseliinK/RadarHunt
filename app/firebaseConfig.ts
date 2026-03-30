import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// I fetch my secret keys from the .env file
// This way I can safely upload my code to GitHub without exposing them
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID
};

// Here I initialize the connection to Firebase
const app = initializeApp(firebaseConfig);

// I export 'db' (the database) so I can save route data in the cloud
export const db = getFirestore(app);