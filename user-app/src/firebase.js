import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyA0WXbkFFPYavIpJEv0BhY6NMKxTzoXpC8",
  authDomain: "stake-89131.firebaseapp.com",
  projectId: "stake-89131",
  storageBucket: "stake-89131.firebasestorage.app",
  messagingSenderId: "1018689965703",
  appId: "1:1018689965703:web:78e83a4e9236863886b222",
  measurementId: "G-PF3RC7XBGR"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
export const analytics = getAnalytics(app);

googleProvider.setCustomParameters({ prompt: "select_account" });

export default app;
