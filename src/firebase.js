


import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDi6Kb6iHDnOTa7xdRqOzSBD5t2GLy_mwY",
  authDomain: "clinic-app-82c9a.firebaseapp.com",
  projectId: "clinic-app-82c9a",
  appId: "1:228330934339:web:76701b88a30000c91944f6"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();

export const signInWithGoogle = () => {
  return signInWithPopup(auth, provider);
};