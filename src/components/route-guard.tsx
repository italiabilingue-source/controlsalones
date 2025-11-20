"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/lib/definitions";
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TriangleAlert } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function RouteGuard({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles: Role[];
}) {
  const { role, user } = useAuth();
  const router = useRouter();

  const isAllowed = user && allowedRoles.includes(role);

  useEffect(() => {
    if (user && !isAllowed) {
      router.push("/");
    }
  }, [isAllowed, user, router]);

  if (!user) {
    return (
        <div className="space-y-8">
            <Skeleton className="h-10 w-1/3" />
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/4" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </CardContent>
            </Card>
        </div>
    );
  }

  if (!isAllowed) {
    return (
        <div className="flex items-center justify-center h-full pt-16">
            <Card className="w-full max-w-md">
                <CardHeader className="items-center text-center">
                    <div className="p-3 rounded-full bg-destructive/10">
                        <TriangleAlert className="h-8 w-8 text-destructive" />
                    </div>
                    <CardTitle className="font-headline text-2xl pt-2">Acceso Denegado</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    <p className="text-muted-foreground">No tienes permiso para ver esta página. Serás redirigido al panel principal.</p>
                </CardContent>
            </Card>
        </div>
    );
  }

  return <>{children}</>;
}
