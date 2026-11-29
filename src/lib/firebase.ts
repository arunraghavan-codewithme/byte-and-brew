import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

// Settings come from the .env.local file (never hard-code them here)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Start Firebase once, and share the database connection with the whole app
export const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)