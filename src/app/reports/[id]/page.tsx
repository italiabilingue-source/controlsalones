"use client";

import { RouteGuard } from "@/components/route-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function ReportDetailPageContent({ params }: { params: { id: string } }) {
    return (
        <div className="container mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Detalle del Reporte</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Visualizando detalles para el reporte ID: <span className="font-mono bg-muted text-muted-foreground px-2 py-1 rounded">{params.id}</span></p>
                </CardContent>
            </Card>
        </div>
    );
}


export default function ReportDetailPage({ params }: { params: { id: string } }) {
    return (
        <RouteGuard allowedRoles={['technician', 'admin']}>
            <ReportDetailPageContent params={params} />
        </RouteGuard>
    )
}
