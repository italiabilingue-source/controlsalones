"use client";

import { useContext } from "react";
import { AuthContext } from "@/components/providers/auth-provider";
import { useUser as useFirebaseUser } from "@/firebase"; // Import the original hook

// This hook provides the simulated user profile and role switching logic
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within a FirebaseClientProvider > AuthProvider");
  }
  return context;
}

// Keep the original useUser hook for direct access to Firebase auth state if needed
export function useUser() {
    return useFirebaseUser();
}
