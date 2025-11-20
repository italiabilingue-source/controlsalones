"use client";

import Link from "next/link";
import { Building2 } from "lucide-react";
import { RoleSwitcher } from "./auth/role-switcher";
import { useAuth } from "@/hooks/use-auth";

export default function AppHeader() {
  const { isUserLoading } = useAuth();
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Building2 className="h-6 w-6 text-primary" />
            <span className="font-bold font-headline sm:inline-block">
              Control de Salones
            </span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          {!isUserLoading && <RoleSwitcher />}
        </div>
      </div>
    </header>
  );
}
