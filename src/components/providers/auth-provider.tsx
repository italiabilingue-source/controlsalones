"use client";

import React, { createContext, useState, useMemo, ReactNode, useEffect } from "react";
import type { Role, User } from "@/lib/definitions";
import { USERS_MOCK } from "@/lib/data";
import { useUser } from "@/firebase";

interface AuthContextType {
  user: (User & { uid: string }) | null;
  role: Role;
  setRole: (role: Role) => void;
  users: User[];
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user: firebaseUser, isUserLoading } = useUser();
  const [role, setRole] = useState<Role>('admin');
  
  const users = USERS_MOCK;
  const currentUser = useMemo(() => {
    if (isUserLoading || !firebaseUser) return null;
    
    const matchedUser = users.find(u => u.role === role);
    if (!matchedUser) return { ...users[0], uid: firebaseUser.uid }

    return {
      ...matchedUser,
      uid: firebaseUser.uid,
    }
  }, [role, users, firebaseUser, isUserLoading]);


  const value = useMemo(() => ({
    user: currentUser,
    role,
    setRole,
    users,
  }), [currentUser, role, users]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
