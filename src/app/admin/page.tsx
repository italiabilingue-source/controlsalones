"use client";

import AdminDashboard from "@/components/dashboard/admin-dashboard";
import { RouteGuard } from "@/components/route-guard";

export default function AdminPage() {
  return (
    <RouteGuard allowedRoles={['admin']}>
      <div className="container mx-auto p-4 md:p-8">
        <AdminDashboard />
      </div>
    </RouteGuard>
  );
}
