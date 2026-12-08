import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getMessaging, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: 'AIzaSyBJ_LsJSgvgdV0VDmBInOAtIzhIiWd-hlM',
  authDomain: 'zain-food-products.firebaseapp.com',
  projectId: 'zain-food-products',
  storageBucket: 'zain-food-products.firebasestorage.app',
  messagingSenderId: '58748925660',
  appId: '1:58748925660:web:de209c6408f17f72e06619',
  measurementId: 'G-ZEC4H3HQ7E',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);

export async function getMessagingIfSupported() {
  try {
    if (await isSupported()) {
      return getMessaging(app);
    }
  } catch {
    // Messaging not supported in this browser
  }
  return null;
}
