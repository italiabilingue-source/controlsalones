"use client";

import { useAuth } from "@/hooks/use-auth";
import AdminDashboard from "@/components/dashboard/admin-dashboard";
import JanitorDashboard from "@/components/dashboard/janitor-dashboard";
import TechnicianDashboard from "@/components/dashboard/technician-dashboard";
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
