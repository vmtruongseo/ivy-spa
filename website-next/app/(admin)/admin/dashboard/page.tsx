import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Overview } from "@/components/admin/Overview";
import { RecentSales } from "@/components/admin/RecentSales";
import FinancialChart from "@/components/admin/FinancialChart";
import InventoryStatus from "@/components/admin/InventoryStatus";
import { getPayloadClient } from "@/lib/payload";
import { Users, CreditCard, Activity, DollarSign, Video, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SyncStaffButton } from "@/components/admin/SyncStaffButton";

export const metadata = {
  title: 'Super Manager Dashboard | IVY Spa',
};

export default async function AdminDashboard() {
  const payload = await getPayloadClient()

  // Fetch Virtual Location
  const virtualLocation = await payload.find({
    collection: 'locations',
    where: { type: { equals: 'virtual' } },
    limit: 1,
  })
  
  const virtualLocationId = virtualLocation.docs[0]?.id

  // Fetch Upcoming Online Bookings
  const onlineBookings = virtualLocationId ? await payload.find({
    collection: 'bookings',
    where: { 
      location: { equals: virtualLocationId },
      startTime: { greater_than: new Date().toISOString() }
    },
    limit: 5,
    sort: 'startTime',
  }) : { totalDocs: 0, docs: [] }

  // Mock data for Financial Chart (P&L)
  const financialData = [
    { date: "Jan", revenue: 150000000, expenses: 80000000 },
    { date: "Feb", revenue: 180000000, expenses: 90000000 },
    { date: "Mar", revenue: 220000000, expenses: 100000000 },
    { date: "Apr", revenue: 200000000, expenses: 95000000 },
    { date: "May", revenue: 250000000, expenses: 110000000 },
    { date: "Jun", revenue: 300000000, expenses: 120000000 },
  ]

  // Mock data for Inventory Alerts
  const lowStockItems = [
    { id: "1", name: "Anti-Aging Serum", sku: "SRM-001", currentStock: 5, minStock: 10, location: "District 1" },
    { id: "2", name: "Facial Cleanser", sku: "CLN-002", currentStock: 3, minStock: 15, location: "District 3" },
    { id: "3", name: "Massage Oil", sku: "OIL-005", currentStock: 2, minStock: 8, location: "Thao Dien" },
  ]

  const customers = await payload.find({
    collection: "customers",
    depth: 0,
    limit: 0, // Just count
  })

  const orders = await payload.find({
    collection: "orders",
    depth: 0,
    limit: 0,
  })

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          <SyncStaffButton />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₫45,231,890</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Subscriptions
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{customers.totalDocs}</div>
            <p className="text-xs text-muted-foreground">
              +180.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{orders.totalDocs}</div>
            <p className="text-xs text-muted-foreground">
              +19% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Now</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+573</div>
            <p className="text-xs text-muted-foreground">
              +201 since last hour
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Online Consultations</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{onlineBookings.totalDocs}</div>
            <p className="text-xs text-muted-foreground">
              Upcoming sessions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Online Consultation Quick Actions */}
      {onlineBookings.docs.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Upcoming Online Consultations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {onlineBookings.docs.map((booking: any) => (
                  <div key={booking.id} className="flex items-center">
                    <div className="ml-4 space-y-1">
                      <p className="text-sm font-medium leading-none">{booking.customer?.name || 'Guest'}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(booking.startTime).toLocaleString()}
                      </p>
                    </div>
                    <div className="ml-auto font-medium">
                      {booking.meetingLink ? (
                        <Button size="sm" asChild>
                          <Link href={booking.meetingLink} target="_blank">Join Meeting</Link>
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline">Generate Link</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
            <FinancialChart data={financialData} />
        </div>

        {/* Inventory Status - Takes up 3 columns */}
        <div className="col-span-3">
            <InventoryStatus lowStockItems={lowStockItems} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <Overview />
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentSales />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
