import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../firebase.js";

// Mensajes en español para los errores más comunes de Firebase Auth.
const MESSAGES = {
  "auth/invalid-credential": "Correo o contraseña incorrectos.",
  "auth/invalid-email": "El correo no es válido.",
  "auth/user-disabled": "Esta cuenta está desactivada.",
  "auth/too-many-requests": "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
  "auth/network-request-failed": "Sin conexión a internet.",
  "auth/missing-password": "Escribe la contraseña.",
};
export const authMessage = e => MESSAGES[e?.code] ?? "No se pudo iniciar sesión. Inténtalo de nuevo.";

/** Sesión con correo y contraseña. user: undefined = cargando, null = sin sesión. */
export function useAuth() {
  const [user, setUser] = useState(undefined);

  useEffect(() => onAuthStateChanged(auth, u => setUser(u ?? null)), []);

  const signIn = useCallback((email, password) => signInWithEmailAndPassword(auth, email.trim(), password), []);
  const resetPassword = useCallback(email => sendPasswordResetEmail(auth, email.trim()), []);
  const logOut = useCallback(() => signOut(auth), []);

  return { user, signIn, resetPassword, signOut: logOut };
}
