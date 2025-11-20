"use client";

import { RouteGuard } from "@/components/route-guard";
import JanitorDashboard from "@/components/dashboard/janitor-dashboard";

export default function OrdenanzaPage() {
    return (
        <div className="container mx-auto p-4 md:p-8">
            <RouteGuard allowedRoles={['janitor']}>
                <JanitorDashboard />
            </RouteGuard>
        </div>
    );
}
