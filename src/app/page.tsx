"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth, loginWithGoogle } from "@/lib/firebase";

export default function IndexPage() {
  const router = useRouter();

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user) {
        if (user.email === "thanaphoom40852@gmail.com") {
          router.push("/admin"); // ถ้าเป็น admin
        } else {
          router.push("/app"); // ถ้าเป็น user
        }
      }
    });
    return () => unsub();
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-950 text-white font-sans">
      <div className="text-center space-y-6">
        <h1 className="text-4xl font-bold text-pink-400">🎒 EduLend</h1>
        <p className="opacity-70">ระบบยืมของออนไลน์</p>

        <button
          onClick={loginWithGoogle}
          className="cursor-target px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-black font-semibold hover:opacity-90 active:scale-95 transition"
        >
          เข้าสู่ระบบด้วย Google
        </button>
      </div>
    </main>
  );
}
