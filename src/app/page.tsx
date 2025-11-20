"use client";

import AdminDashboard from "@/components/dashboard/admin-dashboard";
import { RouteGuard } from "@/components/route-guard";

export default function DashboardPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <RouteGuard allowedRoles={['admin']}>
        <AdminDashboard />
      </RouteGuard>
    </div>
  );
}
