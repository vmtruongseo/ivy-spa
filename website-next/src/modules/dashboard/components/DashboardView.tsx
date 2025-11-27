"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { QuickActions } from "./QuickActions"
import { RecentActivity } from "./RecentActivity"
import { DollarSign, Users, Calendar, ShoppingBag, Activity, FileText, Star, Megaphone, TrendingUp } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface DashboardData {
  revenue: any
  bookings: any[]
  orders: any[]
  customers: any
  reviews: any
  treatments: any
  marketing: any
  recentActivities: any[]
  currency: string
}

export function DashboardView({ data }: { data: DashboardData }) {
  const { revenue, bookings, orders, customers, reviews, treatments, marketing, recentActivities, currency } = data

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
        <QuickActions />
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
          <Tabs defaultValue="marketing" className="space-y-4">
            <TabsList>
              <TabsTrigger value="marketing">Marketing Funnel</TabsTrigger>
              <TabsTrigger value="bookings">Bookings</TabsTrigger>
              <TabsTrigger value="orders">Orders</TabsTrigger>
              <TabsTrigger value="customers">Customers</TabsTrigger>
            </TabsList>
            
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
                <CardHeader>
                  <CardTitle>Recent Bookings</CardTitle>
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
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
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
                <CardHeader>
                  <CardTitle>Top Spenders</CardTitle>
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
