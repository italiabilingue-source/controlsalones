"use client";

import TechnicianDashboard from "@/components/dashboard/technician-dashboard";
import { RouteGuard } from "@/components/route-guard";

export default function TecnicoPage() {
    return (
        <RouteGuard allowedRoles={['technician', 'admin']}>
            <div className="container mx-auto p-4 md:p-8">
                <TechnicianDashboard />
            </div>
        </RouteGuard>
    );
}
