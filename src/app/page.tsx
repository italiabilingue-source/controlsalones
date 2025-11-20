"use client";

import { useAuth } from "@/hooks/use-auth";
import AdminDashboard from "@/components/dashboard/admin-dashboard";
import JanitorDashboard from "@/components/dashboard/janitor-dashboard";
import TechnicianDashboard from "@/components/dashboard/technician-dashboard";

export default function DashboardPage() {
  const { role } = useAuth();

  return (
    <div className="container mx-auto p-4 md:p-8">
      {role === "admin" && <AdminDashboard />}
      {role === "janitor" && <JanitorDashboard />}
      {role ==='technician' && <TechnicianDashboard />}
    </div>
  );
}
