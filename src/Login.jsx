import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "./firebase";

export default function Login({ setUser }) {
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-[#f4f6f8]">

      <div className="bg-white p-8 rounded-3xl shadow-md w-[350px] text-center">

        {/* LOGO / TITLE */}
        <h1 className="text-2xl font-bold text-green-900 mb-2">
          SIGNN
        </h1>

        <p className="text-sm text-gray-500 mb-6">
          Dr Lakshmi Hair & Skin Clinic
        </p>

        {/* GOOGLE BUTTON */}
        <button
          onClick={handleGoogleLogin}
          className="w-full bg-gradient-to-r from-green-900 to-green-600 text-white py-3 rounded-xl font-medium"
        >
          Sign in with Google
        </button>

        <p className="text-xs text-gray-400 mt-4">
          Secure login for doctors only
        </p>

      </div>
    </div>
  );
}