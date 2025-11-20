"use client";

import React, { createContext, useState, useMemo, ReactNode, useEffect } from "react";
import { useUser } from "@/firebase";
import type { Role, User } from "@/lib/definitions";
import { USERS_MOCK } from "@/lib/data";
import { User as FirebaseUser } from "firebase/auth";

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  role: Role;
  setRole: (role: Role) => void;
  users: User[];
  isUserLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to inject a role into the user object for the demo
const getAppUser = (fbUser: FirebaseUser | null, role: Role): User | null => {
    if (!fbUser) return null;

    const mockUser = USERS_MOCK.find(u => u.role === role);

    return {
        id: fbUser.uid,
        name: mockUser?.name ?? fbUser.displayName ?? 'Usuario Anónimo',
        avatarUrl: mockUser?.avatarUrl ?? fbUser.photoURL ?? `https://i.pravatar.cc/150?u=${fbUser.uid}`,
        role: role,
    }
}


export function AuthProvider({ children }: { children: ReactNode }) {
  const { user: firebaseUser, isUserLoading } = useUser();
  const [role, setRole] = useState<Role>('admin');
  
  const appUser = useMemo(() => getAppUser(firebaseUser, role), [firebaseUser, role]);

  const value = useMemo(() => ({
    user: appUser,
    firebaseUser,
    role,
    setRole,
    users: USERS_MOCK, // for the switcher
    isUserLoading,
  }), [appUser, firebaseUser, role, isUserLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
