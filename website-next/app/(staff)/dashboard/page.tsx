import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { auth } from "@/auth";
import { isFeatureEnabled } from "@/config/modules";
import { 
  startOfDay, endOfDay, format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, 
  subDays, subWeeks, subMonths, differenceInMinutes 
} from "date-fns";
import { Calendar, CheckCircle, Clock, DollarSign, Users, ArrowRight, AlertCircle, Trophy, Medal, Award, Timer } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import DashboardFilter from './DashboardFilter';
import CheckInButton from "@/modules/service-ops/components/Dashboard/CheckInButton";

export const metadata = {
  title: 'Dashboard Overview | IVY Spa',
};

export default async function DashboardOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; startDate?: string; endDate?: string }>;
}) {
  const { period = 'today', startDate, endDate } = await searchParams;
  const payload = await getPayloadClient();
  const session = await auth();
  const user = session?.user;
  const now = new Date();
  
  // Data Scoping Logic
  const userRoles = (user?.roles as string[]) || [];
  const userLocation = user?.location;
  
  const isSuperAdmin = userRoles.includes('super-admin') || userRoles.includes('admin');
  const isStaffOrManager = userRoles.some(r => ['branch-manager', 'receptionist', 'doctor', 'nurse', 'staff'].includes(r));
  
  let locationFilter: any = {};
  
  if (!isSuperAdmin && isStaffOrManager && userLocation) {
    locationFilter = {
      location: { equals: userLocation }
    };
  }

  let start: Date;
  let end: Date;
  let label = '';

  switch (period) {
    case 'custom':
      if (startDate && endDate) {
        start = startOfDay(new Date(startDate));
        end = endOfDay(new Date(endDate));
        label = `${format(start, 'dd/MM/yyyy')} - ${format(end, 'dd/MM/yyyy')}`;
      } else {
        start = startOfDay(now);
        end = endOfDay(now);
        label = 'Today';
      }
      break;
    case 'yesterday':
      start = startOfDay(subDays(now, 1));
      end = endOfDay(subDays(now, 1));
      label = 'Yesterday';
      break;
    case 'this_week':
      start = startOfWeek(now, { weekStartsOn: 1 });
      end = endOfWeek(now, { weekStartsOn: 1 });
      label = 'This Week';
      break;
    case 'last_week':
      start = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
      end = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
      label = 'Last Week';
      break;
    case 'this_month':
      start = startOfMonth(now);
      end = endOfMonth(now);
      label = 'This Month';
      break;
    case 'last_month':
      start = startOfMonth(subMonths(now, 1));
      end = endOfMonth(subMonths(now, 1));
      label = 'Last Month';
      break;
    case 'today':
    default:
      start = startOfDay(now);
      end = endOfDay(now);
      label = 'Today';
      break;
  }

  const startIso = start.toISOString();
  const endIso = end.toISOString();

  // 1. Fetch Bookings
  let bookings: any = { docs: [] };
  if (isFeatureEnabled('sales', 'bookings')) {
    bookings = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          { startTime: { greater_than_equal: startIso, less_than_equal: endIso } },
          { status: { not_equals: 'cancelled' } },
          ...(Object.keys(locationFilter).length > 0 ? [locationFilter] : [])
        ]
      },
      depth: 1,
      sort: 'startTime',
      limit: 100,
    });
  }

  // 2. Fetch Orders (Revenue)
  let orders: any = { docs: [] };
  if (isFeatureEnabled('sales', 'pos')) {
    orders = await payload.find({
      collection: 'orders',
      where: {
        and: [
          { createdAt: { greater_than_equal: startIso, less_than_equal: endIso } },
          { status: { not_equals: 'cancelled' } },
          ...(Object.keys(locationFilter).length > 0 ? [locationFilter] : [])
        ]
      },
      limit: 100,
    });
  }

  // 3. Calculate Stats
  const totalBookings = bookings.docs.length;
  const pendingCheckins = bookings.docs.filter((b: any) => b.status === 'confirmed' || b.status === 'pending').length;
  const inService = bookings.docs.filter((b: any) => b.status === 'in-service').length;
  const completed = bookings.docs.filter((b: any) => b.status === 'completed').length;
  
  const revenue = orders.docs.reduce((sum: number, order: any) => sum + (order.total || 0), 0);

  // Near Completion (In Service & End Time is close)
  const nearCompletion = bookings.docs
    .filter((b: any) => b.status === 'in-service')
    .map((b: any) => ({
        ...b,
        minutesLeft: differenceInMinutes(new Date(b.endTime), now)
    }))
    .sort((a: any, b: any) => a.minutesLeft - b.minutesLeft);

  // Recent Transactions (Completed Bookings & Orders)
  const recentTransactions = [
    ...bookings.docs.filter((b: any) => b.status === 'completed').map((b: any) => ({
        type: 'booking',
        id: b.id,
        date: b.endTime,
        customer: b.customer?.name || 'Guest',
        amount: 0, // Bookings might not have total directly, usually in Order
        details: b.service?.name || 'Service'
    })),
    ...orders.docs.map((o: any) => ({
        type: 'order',
        id: o.id,
        date: o.createdAt,
        customer: o.customerInfo?.name || 'Guest',
        amount: o.total,
        details: `${o.items?.length || 0} items`
    }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  // 5. Calculate Top Services
  const serviceCounts: Record<string, number> = {};
  orders.docs.forEach((order: any) => {
    if (order.items) {
      order.items.forEach((item: any) => {
        if (item.type === 'service') {
          const serviceName = item.name || 'Unknown';
          serviceCounts[serviceName] = (serviceCounts[serviceName] || 0) + (item.quantity || 1);
        }
      });
    }
  });
  const topServices = Object.entries(serviceCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 6. Calculate Staff Performance (Revenue)
  const staffStats: Record<string, { name: string; revenue: number }> = {};
  orders.docs.forEach((order: any) => {
      if (order.items) {
          order.items.forEach((item: any) => {
              if (item.staff) {
                  const staffId = typeof item.staff === 'string' ? item.staff : item.staff.id;
                  const staffName = typeof item.staff === 'string' ? 'Unknown' : item.staff.name;
                  if (!staffStats[staffId]) staffStats[staffId] = { name: staffName, revenue: 0 };
                  staffStats[staffId].revenue += (item.price || 0) * (item.quantity || 1);
              }
          });
      }
  });
  const topStaff = Object.values(staffStats)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // 4. Get Next Up Bookings (Pending/Confirmed that haven't started yet or are recent)
  // Only relevant if looking at Today or Future. If looking at past, show "Recent" from that period.
  const upcomingBookings = bookings.docs.filter((b: any) => 
    ['pending', 'confirmed'].includes(b.status)
  ).slice(0, 5);

  return (
    <div className="h-full p-6 flex flex-col overflow-y-auto bg-gray-50/50">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-playfair">Dashboard Overview</h1>
          <p className="text-gray-500">
            {label} • {format(start, 'MMM d')} - {format(end, 'MMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <DashboardFilter />
          <Link href="/dashboard/calendar">
            <Button variant="outline">View Calendar</Button>
          </Link>
          <Link href="/pos">
            <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">
              Open POS
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard 
          title={`${label}'s Bookings`}
          value={totalBookings} 
          icon={Calendar} 
          color="text-blue-600" 
          bg="bg-blue-50"
        />
        <StatCard 
          title="Pending Check-in" 
          value={pendingCheckins} 
          icon={Users} 
          color="text-orange-600" 
          bg="bg-orange-50"
        />
        <StatCard 
          title="In Service" 
          value={inService} 
          icon={Clock} 
          color="text-purple-600" 
          bg="bg-purple-50"
        />
        <StatCard 
          title="Completed" 
          value={completed} 
          icon={CheckCircle} 
          color="text-green-600" 
          bg="bg-green-50"
        />
        <StatCard 
          title={`${label}'s Revenue`}
          value={formatCurrency(revenue)} 
          icon={DollarSign} 
          color="text-emerald-600" 
          bg="bg-emerald-50"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Bookings & Transactions */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Near Completion */}
          {nearCompletion.length > 0 && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900 font-playfair flex items-center gap-2">
                        <Timer className="w-5 h-5 text-orange-500" />
                        Finishing Soon
                    </h2>
                </div>
                <div className="space-y-3">
                    {nearCompletion.map((booking: any) => (
                        <div key={booking.id} className="flex items-center justify-between p-3 bg-orange-50/50 rounded-lg border border-orange-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-orange-600 font-bold shadow-sm">
                                    {booking.minutesLeft > 0 ? booking.minutesLeft : '0'}
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">{booking.customer?.name}</p>
                                    <p className="text-xs text-gray-500">{booking.service?.name || 'Service'}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-medium text-orange-700">
                                    {booking.minutesLeft > 0 ? `${booking.minutesLeft} mins left` : 'Overdue'}
                                </p>
                                <p className="text-xs text-gray-400">Ends {format(new Date(booking.endTime), 'HH:mm')}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          )}

          {/* Upcoming Bookings */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900 font-playfair">Upcoming Check-ins</h2>
              <Link href="/dashboard/bookings" className="text-sm text-ivy-primary hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-4">
              {upcomingBookings.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CheckCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No pending bookings for today</p>
                </div>
              ) : (
                upcomingBookings.map((booking: any) => {
                  if (!booking || !booking.id) return null;
                  return (
                  <div key={booking.id} className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:border-ivy-primary/30 hover:bg-ivy-primary/5 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-16 text-center">
                        <p className="text-lg font-bold text-gray-900">
                          {format(new Date(booking.startTime), 'HH:mm')}
                        </p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {typeof booking.customer?.name === 'object' 
                            ? (booking.customer.name.vi || booking.customer.name.en) 
                            : booking.customer?.name || 'Guest'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {(() => {
                            const service = booking.service;
                            if (Array.isArray(service)) {
                               return service.map((s: any) => 
                                 typeof s.name === 'object' ? (s.name.vi || s.name.en) : s.name
                               ).join(', ');
                            }
                            return typeof service?.name === 'object'
                              ? (service.name.vi || service.name.en)
                              : service?.name;
                          })()}
                        </p>
                        {booking.location && (
                          <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                           <span className="w-3 h-3 inline-block">📍</span>
                           {typeof booking.location === 'string' ? 'Location' : booking.location.name}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                        {booking.status}
                      </Badge>
                      <CheckInButton bookingId={booking.id} currentStatus={booking.status} />
                    </div>
                  </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900 font-playfair">Recent Transactions</h2>
            </div>
            <div className="space-y-4">
                {recentTransactions.map((tx: any) => (
                    <div key={tx.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'order' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                                {tx.type === 'order' ? <DollarSign className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">{tx.customer}</p>
                                <p className="text-xs text-gray-500 capitalize">{tx.type} • {tx.details}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-gray-900">{tx.amount > 0 ? formatCurrency(tx.amount) : '-'}</p>
                            <p className="text-xs text-gray-400">{format(new Date(tx.date), 'HH:mm')}</p>
                        </div>
                    </div>
                ))}
            </div>
          </div>
        </div>

        {/* Right Column: Top Stats */}
        <div className="space-y-8">
          {/* Top Services */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 font-playfair mb-6 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                Top Services
            </h2>
            <div className="space-y-4">
              {topServices.map((service, index) => (
                <div key={service.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                        ${index === 0 ? 'bg-yellow-100 text-yellow-700' : 
                          index === 1 ? 'bg-gray-100 text-gray-700' : 
                          index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-500'}
                    `}>
                      {index + 1}
                    </div>
                    <span className="text-sm font-medium text-gray-700 truncate max-w-[150px]">{service.name}</span>
                  </div>
                  <Badge variant="secondary">{service.count}</Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Top Staff */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 font-playfair mb-6 flex items-center gap-2">
                <Medal className="w-5 h-5 text-blue-500" />
                Top Staff
            </h2>
            <div className="space-y-4">
              {topStaff.map((staff, index) => (
                <div key={staff.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                        ${index === 0 ? 'bg-yellow-100 text-yellow-700' : 
                          index === 1 ? 'bg-gray-100 text-gray-700' : 
                          index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-500'}
                    `}>
                      {index + 1}
                    </div>
                    <span className="text-sm font-medium text-gray-700">{staff.name}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{formatCurrency(staff.revenue)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bg }: any) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
      <div className={`p-3 rounded-lg ${bg}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
      </div>
    </div>
  );
}
