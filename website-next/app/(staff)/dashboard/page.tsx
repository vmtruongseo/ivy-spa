import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { 
  startOfDay, endOfDay, format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, 
  subDays, subWeeks, subMonths 
} from "date-fns";
import { Calendar, CheckCircle, Clock, DollarSign, Users, ArrowRight, AlertCircle } from "lucide-react";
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
  searchParams: Promise<{ period?: string }>;
}) {
  const { period = 'today' } = await searchParams;
  const payload = await getPayloadClient();
  const now = new Date();
  
  let start: Date;
  let end: Date;
  let label = '';

  switch (period) {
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
  const bookings = await payload.find({
    collection: 'bookings',
    where: {
      startTime: { greater_than_equal: startIso, less_than_equal: endIso },
      status: { not_equals: 'cancelled' }
    },
    depth: 1,
    sort: 'startTime',
    limit: 100,
  });

  // 2. Fetch Orders (Revenue)
  const orders = await payload.find({
    collection: 'orders',
    where: {
      createdAt: { greater_than_equal: startIso, less_than_equal: endIso },
      status: { not_equals: 'cancelled' }
    },
    limit: 100,
  });

  // 3. Calculate Stats
  const totalBookings = bookings.docs.length;
  const pendingCheckins = bookings.docs.filter((b: any) => b.status === 'confirmed' || b.status === 'pending').length;
  const inService = bookings.docs.filter((b: any) => b.status === 'in-service').length;
  const completed = bookings.docs.filter((b: any) => b.status === 'completed').length;
  
  const revenue = orders.docs.reduce((sum: number, order: any) => sum + (order.total || 0), 0);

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
          title={`${label}'s Revenue`}
          value={formatCurrency(revenue)} 
          icon={DollarSign} 
          color="text-emerald-600" 
          bg="bg-emerald-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Schedule */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">Upcoming Arrivals</h2>
            <Link href="/dashboard/calendar" className="text-sm text-ivy-primary hover:underline flex items-center gap-1">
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
              upcomingBookings.map((booking: any) => (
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
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                      {booking.status}
                    </Badge>
                    <CheckInButton bookingId={booking.id} currentStatus={booking.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions / Alerts */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link href="/dashboard/calendar" className="block">
                <Button variant="outline" className="w-full justify-start h-12">
                  <Calendar className="w-4 h-4 mr-2" /> New Booking
                </Button>
              </Link>
              <Link href="/dashboard/customers" className="block">
                <Button variant="outline" className="w-full justify-start h-12">
                  <Users className="w-4 h-4 mr-2" /> Lookup Customer
                </Button>
              </Link>
            </div>
          </div>

          {/* System Status / Alerts */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
             <h2 className="text-lg font-bold text-gray-900 mb-4">System Status</h2>
             <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p>System is running normally. All services are operational.</p>
                </div>
                <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Database</span>
                    <span className="text-green-600 font-medium flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div> Connected
                    </span>
                </div>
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
