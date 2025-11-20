"use client";

import { RouteGuard } from "@/components/route-guard";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

function ReportsPageContent() {
    return (
        <div className="container mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Página de Reportes</CardTitle>
                </CardHeader>
            </Card>
        </div>
    );
}

export default function ReportsPage() {
    return (
        <RouteGuard allowedRoles={['admin', 'technician']}>
            <ReportsPageContent />
        </RouteGuard>
    )
}
