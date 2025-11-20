"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="container mx-auto flex items-center justify-center min-h-[calc(100vh-57px)]">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-2xl font-headline">Bienvenido a Control de Salones</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
            <Link href="/admin" passHref>
                <Button className="w-full justify-between">
                    Ir al Panel de Administrador
                    <ArrowRight />
                </Button>
            </Link>
            <Link href="/ordenanza" passHref>
                <Button variant="secondary" className="w-full justify-between">
                    Ir al Panel de Ordenanza
                    <ArrowRight />
                </Button>
            </Link>
            <Link href="/tecnico" passHref>
                <Button variant="secondary" className="w-full justify-between">
                    Ir al Panel de Técnico
                    <ArrowRight />
                </Button>
            </Link>
        </CardContent>
      </Card>
    </div>
  );
}
