import React, { useState, useEffect } from "react";
// --- Firebase imports ---
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
// import { getAnalytics } from "firebase/analytics"; // Optional, only if you want analytics

// --- Firebase project configuration ---
// (Get this from your Firebase Console -> Project Settings)
const firebaseConfig = {
  apiKey: "AIzaSyAdWP-2vfV9SndcgvQizcrCIb8vTtp1JFo",
  authDomain: "gzonesphere-e5a38.firebaseapp.com",
  projectId: "gzonesphere-e5a38",
  storageBucket: "gzonesphere-e5a38.appspot.com", // <--- Correct domain for storage bucket
  messagingSenderId: "677731732662",
  appId: "1:677731732662:web:a8e34f062a45380c3bea17",
  measurementId: "G-4VY98YN05Z",
};

// --- Initialize Firebase and Authentication ---
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app); // Optional
const auth = getAuth(app); // Firebase Auth instance
const provider = new GoogleAuthProvider(); // Google Auth Provider

// --- Main Login Page Component ---
export default function LoginPage() {
  // Track the logged-in user, loading state, and errors
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Listen for login/logout changes and update "user"
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub(); // Cleanup listener on component unmount
  }, []);

  // --- Login Handler (Google Sign-In) ---
  const handleLogin = async () => {
    setLoading(true); // Show "Signing in..." while waiting
    setErr(""); // Clear old errors
    try {
      await signInWithPopup(auth, provider); // Open Google login popup
      // If successful, user info will be set by the onAuthStateChanged above
    } catch (error) {
      setErr(error.message); // Show any errors (eg. popup closed, network error)
    }
    setLoading(false); // Hide loading
  };

  // --- Logout Handler ---
  const handleLogout = () => signOut(auth);

  // --- Main UI ---
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#65BBC9] via-[#CA944F]/30 to-[#2E2D2A]">
      <div className="bg-white/90 rounded-2xl shadow-2xl p-8 max-w-sm w-full flex flex-col items-center gap-6">
        {/* --- Logo --- */}
        <img src="/images/gzonesphere-logo.svg" alt="GZoneSphere" className="w-24 h-24 mb-1" />
        <h1 className="text-3xl font-extrabold text-[#2E2D2A] tracking-tight mb-1">
          GZoneSphere Login
        </h1>
        <p className="text-gray-600 mb-3 text-center">
          Sign in to join the community, chat, review, and play!
        </p>

        {/* --- If user is NOT logged in, show the login button --- */}
        {!user ? (
          <div className="flex flex-col gap-4 w-full">
            <button
              className="flex items-center justify-center gap-3 bg-[#CA944F] hover:bg-[#b07a33] transition px-5 py-3 rounded-lg font-bold text-white text-lg shadow-lg"
              onClick={handleLogin}
              disabled={loading}
            >
              <img src="/images/google.svg" alt="Google" className="w-6 h-6" />
              {loading ? "Signing in..." : "Sign in with Google"}
            </button>
            {/* Show any errors (if login fails) */}
            {err && <div className="text-red-600 text-sm text-center">{err}</div>}
          </div>
        ) : (
          // --- If user is logged in, show their info and logout button ---
          <div className="flex flex-col items-center gap-2">
            <img
              src={user.photoURL}
              alt="Avatar"
              className="w-16 h-16 rounded-full border-4 border-[#65BBC9] shadow"
            />
            <div className="text-xl font-bold text-[#2E2D2A]">{user.displayName}</div>
            <div className="text-gray-500">{user.email}</div>
            <button
              className="mt-3 bg-[#46839A] hover:bg-[#366b7b] transition px-4 py-2 rounded-lg text-white font-semibold shadow"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}

        {/* --- Footer --- */}
        <div className="text-xs text-gray-400 mt-5 text-center">
          GZoneSphere &copy; {new Date().getFullYear()}
        </div>
      </div>
    </div>
  );
}
