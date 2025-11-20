"use client";

import React, { createContext, useState, useMemo, ReactNode } from "react";
import type { Role, User } from "@/lib/definitions";
import { USERS_MOCK } from "@/lib/data";

interface AuthContextType {
  user: User | null;
  role: Role;
  setRole: (role: Role) => void;
  users: User[];
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('admin');
  
  const users = USERS_MOCK;
  const currentUser = useMemo(() => {
    // Directly find the user from the mock data based on the current role.
    const matchedUser = users.find(u => u.role === role);
    
    // Fallback to the first user if no match is found (shouldn't happen with valid roles).
    return matchedUser || users[0];
  }, [role, users]);


  const value = useMemo(() => ({
    user: currentUser,
    role,
    setRole,
    users,
  }), [currentUser, role, users]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
