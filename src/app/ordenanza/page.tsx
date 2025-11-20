"use client";

import JanitorDashboard from "@/components/dashboard/janitor-dashboard";
import { RouteGuard } from "@/components/route-guard";

export default function OrdenanzaPage() {
    return (
        <RouteGuard allowedRoles={['janitor', 'admin']}>
            <div className="container mx-auto p-4 md:p-8">
                <JanitorDashboard />
            </div>
        </RouteGuard>
    );
}
