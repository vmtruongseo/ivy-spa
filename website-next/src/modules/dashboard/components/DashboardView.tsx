"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { QuickActions } from "./QuickActions"
import { RecentActivity } from "./RecentActivity"
import { SystemStatusTab } from "./SystemStatusTab"
import { BulletinBoardView } from "@/modules/core/components/BulletinBoardView"
import { SyncAIButtonWebapp } from "@/src/modules/support/components/SyncAIButtonWebapp"
import { useEffect, useState } from "react"
import { DollarSign, Users, Calendar, ShoppingBag, Activity, FileText, Star, Megaphone, TrendingUp } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"
import { useSearchParams, useRouter, usePathname } from "next/navigation"

interface DashboardData {
  revenue: any
  bookings: any[]
  orders: any[]
  customers: any
  reviews: any
  treatments: any
  marketing: any
  topServices: any[]
  topProducts: any[]
  topStaff: any[]
  recentActivities: any[]
  currency: string
  announcements: any[]
}

export function DashboardView({ data }: { data: DashboardData }) {
  const { revenue, bookings, orders, customers, reviews, treatments, marketing, topServices, topProducts, topStaff, recentActivities, currency, announcements } = data
  const [systemHealth, setSystemHealth] = useState<'healthy' | 'degraded' | 'down' | 'unknown'>('unknown')
  
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  
  const currentTab = searchParams.get('tab') || 'bulletin'

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', value)
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  useEffect(() => {
    fetch('/api/system-status')
      .then(res => res.json())
      .then(data => setSystemHealth(data.overall))
      .catch(() => setSystemHealth('unknown'))
  }, [])

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-500'
      case 'degraded': return 'bg-yellow-500'
      case 'down': return 'bg-red-500'
      default: return 'bg-gray-300'
    }
  }

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: currency || 'VND' }).format(amount)
  }

  return (
    <div className="flex flex-col space-y-6">
      {/* Quick Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Executive Dashboard</h2>
          <p className="text-muted-foreground">360° Business Overview</p>
        </div>
        <div className="flex items-center gap-2">
          <SyncAIButtonWebapp />
          <QuickActions />
        </div>
      </div>

      {/* KPI Cards - Row 1: Financial & Operational */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatMoney(revenue.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">
              +{revenue.growth}% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatMoney(customers.aov || 0)}</div>
            <p className="text-xs text-muted-foreground">
              Per transaction
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bookings.length}</div>
            <p className="text-xs text-muted-foreground">
              Today's appointments
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Treatments</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{treatments?.active || 0}</div>
            <p className="text-xs text-muted-foreground">
              Ongoing courses
            </p>
          </CardContent>
        </Card>
      </div>

      {/* KPI Cards - Row 2: Customer & Marketing */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer Satisfaction</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reviews?.averageRating?.toFixed(1) || "0.0"} / 5.0</div>
            <p className="text-xs text-muted-foreground">
              Based on {reviews?.totalReviews || 0} reviews
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{customers.newCustomers}</div>
            <p className="text-xs text-muted-foreground">
              {customers.returningCustomers} returning
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Megaphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{marketing?.activeCampaigns || 0}</div>
            <p className="text-xs text-muted-foreground">
              Running now
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Orders Processed</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orders.length}</div>
            <p className="text-xs text-muted-foreground">
              Today
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Main Content Area (Tabs) */}
        <div className="col-span-4 lg:col-span-5">
          <Tabs value={currentTab} onValueChange={handleTabChange} className="space-y-4">
            <TabsList>
              <TabsTrigger value="bulletin">Bulletin</TabsTrigger>
              <TabsTrigger value="marketing">Marketing Funnel</TabsTrigger>
              <TabsTrigger value="bookings">Bookings</TabsTrigger>
              <TabsTrigger value="orders">Orders</TabsTrigger>
              <TabsTrigger value="customers">Customers</TabsTrigger>
              <TabsTrigger value="services">Top Services</TabsTrigger>
              <TabsTrigger value="products">Top Products</TabsTrigger>
              <TabsTrigger value="staff">Top Staff</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
              <TabsTrigger value="system" className="flex items-center gap-2">
                System Status
                <span className={`h-2 w-2 rounded-full ${getHealthColor(systemHealth)}`} />
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="bulletin" className="space-y-4">
              <BulletinBoardView announcements={announcements || []} />
            </TabsContent>

            <TabsContent value="marketing" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Marketing Funnel</CardTitle>
                  <CardDescription>Conversion from impressions to sales</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {marketing?.funnel?.map((stage: any, index: number) => (
                      <div key={index} className="flex items-center">
                        <div className="w-24 text-sm font-medium">{stage.stage}</div>
                        <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary" 
                            style={{ width: `${(stage.value / marketing.funnel[0].value) * 100}%` }}
                          />
                        </div>
                        <div className="w-16 text-right text-sm">{stage.value}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="bookings" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Recent Bookings</CardTitle>
                  <Link href="/webapp/bookings">
                    <Button variant="outline" size="sm">View Calendar</Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {bookings.slice(0, 5).map((booking: any) => (
                      <div key={booking.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                        <div>
                          <p className="font-medium">{booking.customer?.fullName || 'Guest'}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(booking.startTime).toLocaleTimeString()} - {booking.service?.name?.vi || 'Service'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                           <span className={`px-2 py-1 rounded-full text-xs ${
                             booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                             booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                             'bg-gray-100 text-gray-800'
                           }`}>
                             {booking.status}
                           </span>
                        </div>
                      </div>
                    ))}
                    {bookings.length === 0 && <p className="text-muted-foreground text-center py-4">No bookings today.</p>}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="orders" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Recent Orders</CardTitle>
                  <Link href="/webapp/orders">
                    <Button variant="outline" size="sm">View Orders</Button>
                  </Link>
                </CardHeader>
                <CardContent>
                   <div className="space-y-4">
                    {orders.slice(0, 5).map((order: any) => (
                      <div key={order.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                        <div>
                          <p className="font-medium">#{order.id.slice(-6)}</p>
                          <p className="text-sm text-muted-foreground">
                            {order.customer?.fullName || 'Guest'}
                          </p>
                        </div>
                        <div className="text-right">
                           <p className="font-medium">{formatMoney(order.total)}</p>
                           <span className="text-xs text-muted-foreground">{order.status}</span>
                        </div>
                      </div>
                    ))}
                    {orders.length === 0 && <p className="text-muted-foreground text-center py-4">No orders today.</p>}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="customers" className="space-y-4">
               <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Top Spenders</CardTitle>
                  <Link href="/webapp/customers">
                    <Button variant="outline" size="sm">View Customers</Button>
                  </Link>
                </CardHeader>
                <CardContent>
                   <div className="space-y-4">
                    {customers.topSpenders?.map((customer: any, i: number) => (
                      <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary font-bold">
                            {i + 1}
                          </div>
                          <div>
                            <p className="font-medium">{customer.name}</p>
                            <p className="text-sm text-muted-foreground">{customer.orderCount} orders</p>
                          </div>
                        </div>
                        <p className="font-medium">{formatMoney(customer.totalSpent)}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="services" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Top Performing Services</CardTitle>
                  <Link href="/webapp/services">
                    <Button variant="outline" size="sm">View All Services</Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {topServices?.map((service: any, i: number) => (
                      <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                            {i + 1}
                          </div>
                          <div>
                            <p className="font-medium">{service.name}</p>
                            <p className="text-sm text-muted-foreground">{service.count} bookings</p>
                          </div>
                        </div>
                        <p className="font-medium">{formatMoney(service.revenue)}</p>
                      </div>
                    ))}
                    {(!topServices || topServices.length === 0) && <p className="text-muted-foreground text-center py-4">No service data available.</p>}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="products" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Top Selling Products</CardTitle>
                  <Button variant="outline" size="sm">View Inventory</Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {topProducts?.map((product: any, i: number) => (
                      <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                            {i + 1}
                          </div>
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-muted-foreground">{product.count} sold</p>
                          </div>
                        </div>
                        <p className="font-medium">{formatMoney(product.revenue)}</p>
                      </div>
                    ))}
                    {(!topProducts || topProducts.length === 0) && <p className="text-muted-foreground text-center py-4">No product data available.</p>}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="staff" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Top Performing Staff</CardTitle>
                  <Button variant="outline" size="sm">View Team</Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {topStaff?.map((staff: any, i: number) => (
                      <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold">
                            {i + 1}
                          </div>
                          <div>
                            <p className="font-medium">{staff.name}</p>
                            <p className="text-sm text-muted-foreground">{staff.role}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatMoney(staff.salesRevenue)}</p>
                          <p className="text-xs text-muted-foreground">{staff.servicesPerformed} services</p>
                        </div>
                      </div>
                    ))}
                    {(!topStaff || topStaff.length === 0) && <p className="text-muted-foreground text-center py-4">No staff data available.</p>}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="posts" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Articles</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center py-4">No recent articles.</p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="system" className="space-y-4">
              <SystemStatusTab />
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Sidebar */}
        <div className="col-span-4 lg:col-span-2 space-y-4">
          <RecentActivity activities={recentActivities} />
        </div>
      </div>
    </div>
  )
}
