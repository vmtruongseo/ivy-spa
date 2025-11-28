import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPayloadClient } from "@/lib/payload";
import { Users, CreditCard, Activity, DollarSign, Calendar } from "lucide-react";
import InventoryTasks from "@/components/webapp/InventoryTasks";
import ExpenseApproval from "@/components/webapp/ExpenseApproval";
import TodaySchedule from "@/components/webapp/TodaySchedule";

export default async function WebappDashboard() {
  const payload = await getPayloadClient();

  // Mock data for Inventory Tasks
  const inventoryTasks = [
    { id: "1", name: "Cotton Pads", currentStock: 20, minStock: 50, status: "warning" as const },
    { id: "2", name: "Massage Oil (Lavender)", currentStock: 2, minStock: 10, status: "critical" as const },
  ];

  // Mock data for Expense Approvals
  const expenseRequests = [
    { id: "1", requester: "Sarah Nguyen", amount: 500000, reason: "Office Supplies", date: "Today" },
    { id: "2", requester: "Mike Tran", amount: 1200000, reason: "Staff Lunch", date: "Yesterday" },
  ];

  const customers = await payload.find({
    collection: "customers",
    depth: 0,
    limit: 0,
  });

  const orders = await payload.find({
    collection: "orders",
    depth: 0,
    limit: 0,
  });

  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString();
  const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString();

  const todayBookings = await payload.find({
    collection: "bookings",
    where: {
      startTime: {
        greater_than_equal: startOfDay,
        less_than_equal: endOfDay,
      },
    },
    sort: "startTime",
    depth: 2,
  });

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Branch Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Daily Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₫12,231,000</div>
            <p className="text-xs text-muted-foreground">
              +5% from yesterday
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Appointments
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">
              4 pending confirmation
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+3</div>
            <p className="text-xs text-muted-foreground">
              +1 from yesterday
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Staff Active</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8/10</div>
            <p className="text-xs text-muted-foreground">
              2 on leave
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Main Content Area - 4 cols */}
        <div className="col-span-4 space-y-4">
            <TodaySchedule bookings={todayBookings.docs as any} />
        </div>

        {/* Sidebar Area - 3 cols */}
        <div className="col-span-3 space-y-4">
            <InventoryTasks tasks={inventoryTasks} />
            <ExpenseApproval requests={expenseRequests} />
        </div>
      </div>
    </div>
  );
}
