"use client";

import { RouteGuard } from "@/components/route-guard";
import TechnicianDashboard from "@/components/dashboard/technician-dashboard";

export default function TecnicoPage() {
    return (
        <div className="container mx-auto p-4 md:p-8">
            <RouteGuard allowedRoles={['technician']}>
                <TechnicianDashboard />
            </RouteGuard>
        </div>
    );
}
