"use client";

import React, { createContext, useState, useMemo, ReactNode, useEffect } from "react";
import type { Role, User } from "@/lib/definitions";
import { USERS_MOCK } from "@/lib/data";

interface AuthContextType {
  user: (User & { uid: string }) | null;
  role: Role;
  setRole: (role: Role) => void;
  users: User[];
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('admin');
  
  const users = USERS_MOCK;
  const currentUser = useMemo(() => {
    // Return null since we are not using auth
    return null;
  }, [role, users]);


  const value = useMemo(() => ({
    user: currentUser,
    role,
    setRole,
    users,
  }), [currentUser, role, users]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
