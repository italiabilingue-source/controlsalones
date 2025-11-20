"use client";

import { RouteGuard } from "@/components/route-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function ChecklistPageContent({ params }: { params: { id: string } }) {
    return (
        <div className="container mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Formulario de Revisión</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Completando formulario para el aula ID: <span className="font-mono bg-muted text-muted-foreground px-2 py-1 rounded">{params.id}</span></p>
                </CardContent>
            </Card>
        </div>
    );
}

export default function ChecklistPage({ params }: { params: { id: string } }) {
    return (
        <RouteGuard allowedRoles={['janitor']}>
            <ChecklistPageContent params={params} />
        </RouteGuard>
    )
}
