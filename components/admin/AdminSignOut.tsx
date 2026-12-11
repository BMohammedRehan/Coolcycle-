"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AdminSignOut() {
  const [error, setError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut() {
    setError("");
    setIsSigningOut(true);
    try {
      const { error: signOutError } = await createClient().auth.signOut();
      if (signOutError) throw signOutError;
      window.location.assign("/admin-login");
    } catch {
      setError("Sign out failed. Please try again.");
      setIsSigningOut(false);
    }
  }

  return (
    <>
      {error && <span role="alert">{error}</span>}
      <button
        type="button"
        className="admin-signout"
        onClick={signOut}
        disabled={isSigningOut}
      >
        {isSigningOut ? "Signing out…" : "Sign out"} <LogOut size={15} />
      </button>
    </>
  );
}
