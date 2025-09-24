import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDbjgr5L4Ej-_ead-M8Omai5hrmZ1s1yBc",
  authDomain: "ton888.firebaseapp.com",
  projectId: "ton888",
  storageBucket: "ton888.firebasestorage.app",
  messagingSenderId: "129898691956",
  appId: "1:129898691956:web:3dd49e1a442366a7ae0021",
  measurementId: "G-9Z6ZDCGPTS"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);

export const loginWithGoogle = async () => {
  const result = await signInWithPopup(auth, provider);
  const user = result.user;

  // check user in Firestore
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    // ถ้าไม่มี user ใน DB → สร้างใหม่ (default role = user)
    await setDoc(ref, {
      displayName: user.displayName,
      email: user.email,
      role: "user",
    });
  }

  return user;
};

export const logout = () => signOut(auth);
