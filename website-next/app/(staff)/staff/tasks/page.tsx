import { Metadata } from "next";
import StaffServiceDashboard from "@/modules/service-ops/components/Staff/StaffServiceDashboard";

export const metadata: Metadata = {
  title: "Staff Tasks - IVY Beauty & Spa",
  description: "Manage active treatments and service queue.",
};

export default function StaffTasksPage() {
  return (
    <div className="min-h-screen bg-gray-50/50">
      <StaffServiceDashboard />
    </div>
  );
}
