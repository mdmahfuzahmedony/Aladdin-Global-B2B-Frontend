"use client";

import { useEffect, useState } from "react";
import { saveAuthSession } from "@/lib/auth-session";

export default function AuthCallbackPage() {
  const [message, setMessage] = useState("Completing sign-in...");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
      setMessage("Sign-in could not be completed. Please try again.");
      window.location.replace("/sign-in?error=missing-token");
      return;
    }

    window.history.replaceState(null, "", window.location.pathname);

    try {
      saveAuthSession(token);
      window.location.replace("/");
    } catch (error: unknown) {
      console.error("Unable to store authentication session:", error);
      setMessage("Unable to save your sign-in. Please try again.");
      window.location.replace("/sign-in?error=token-storage-failed");
    }
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p role="status" className="text-sm text-slate-600">
        {message}
      </p>
    </main>
  );
}
