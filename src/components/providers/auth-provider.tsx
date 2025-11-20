"use client";

import type { ReactNode } from "react";
import { createContext, useState, useMemo } from "react";
import type { User, Role } from "@/lib/definitions";
import { USERS } from "@/lib/data";

interface AuthContextType {
  user: User | null;
  role: Role;
  setUser: (user: User | null) => void;
  setRole: (role: Role) => void;
  users: User[];
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('admin');
  const users = USERS;
  const user = useMemo(() => users.find(u => u.role === role) || users[0], [role, users]);

  const value = useMemo(() => ({
    user,
    role,
    setUser: () => {}, // This is a mock, so we don't implement setUser
    setRole,
    users,
  }), [user, role, users]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
