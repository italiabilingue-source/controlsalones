"use client";

import React, { createContext, useState, useMemo, ReactNode, useEffect } from "react";
import type { Role, User } from "@/lib/definitions";
import { useUser, useAuth } from "@/firebase/provider";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { USERS_MOCK } from "@/lib/data";

interface AuthContextType {
  user: (User & { uid: string }) | null;
  role: Role;
  setRole: (role: Role) => void;
  users: User[];
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user: firebaseUser, isUserLoading } = useUser();
  const auth = useAuth();
  
  const [role, setRole] = useState<Role>('admin');
  
  useEffect(() => {
    // Ensure auth is initialized and no user is logged in
    if (auth && !firebaseUser && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
  }, [firebaseUser, isUserLoading, auth]);

  const users = USERS_MOCK;
  const currentUser = useMemo(() => {
    if (!firebaseUser) return null;
    const mockUser = users.find(u => u.role === role);
    return {
      ...mockUser,
      uid: firebaseUser.uid,
      name: mockUser?.name || 'Anonymous',
      avatarUrl: mockUser?.avatarUrl || '',
    };
  }, [firebaseUser, role, users]);


  const value = useMemo(() => ({
    user: currentUser,
    role,
    setRole,
    users,
  }), [currentUser, role, users]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
