import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Configuración pública del proyecto web de Firebase (no es secreta:
// lo que protege los datos son las reglas de firestore.rules).
const firebaseConfig = {
  apiKey: "AIzaSyAFvCLmkaOOX1T5f_PVlz4lfqhqM9fJ8z8",
  authDomain: "bingo-175fa.firebaseapp.com",
  projectId: "bingo-175fa",
  storageBucket: "bingo-175fa.firebasestorage.app",
  messagingSenderId: "350384287781",
  appId: "1:350384287781:web:f6fa3c1f2340f4c36dcfcc",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
