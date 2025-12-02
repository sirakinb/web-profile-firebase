/**
 * Firebase Client Configuration
 * 
 * Environment Files:
 * - `.env.development.local` - Development database (used with `npm run dev`)
 * - `.env.local` - Production database (used with `npm run build` and `npm run start`)
 * 
 * Next.js automatically loads the correct environment file based on the mode.
 * The `projectId` determines which Firebase project/database is connected.
 */
import { initializeApp, getApps, type FirebaseOptions, type FirebaseApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, type Analytics } from 'firebase/analytics';

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const requiredConfig = {
  apiKey: firebaseConfig.apiKey,
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket,
  messagingSenderId: firebaseConfig.messagingSenderId,
  appId: firebaseConfig.appId,
};

const missingEntry = Object.entries(requiredConfig).find(([, value]) => !value);

if (missingEntry) {
  const [envVar] = missingEntry;
  throw new Error(
    `Missing Firebase configuration value for ${envVar}. Ensure NEXT_PUBLIC_FIREBASE_* env vars are set.`
  );
}

// Log environment info in development to verify correct database connection
if (process.env.NODE_ENV === 'development' && typeof window === 'undefined') {
  console.log('🔥 Firebase Environment:', {
    projectId: firebaseConfig.projectId,
    environment: process.env.NODE_ENV,
    note: 'Verify this matches your expected database (dev vs prod)',
  });
}

const app: FirebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

export const db = getFirestore(app);

let analyticsInstance: Analytics | null = null;

export const getFirebaseAnalytics = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  if (analyticsInstance) {
    return analyticsInstance;
  }

  try {
    analyticsInstance = getAnalytics(app);
    return analyticsInstance;
  } catch (error) {
    console.warn('Unable to initialize Firebase Analytics', error);
    return null;
  }
};

export { app };
