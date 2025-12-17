import { getPayloadClient } from "@/lib/payload";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { 
  getRevenueStats, 
  getCustomerStats, 
  getReviewStats, 
  getTreatmentStats, 
  getMarketingStats,
  getTopServices,
  getTopProducts,
  getTopStaff
} from "@/modules/analytics/actions/stats";
import { getAnnouncements } from "@/modules/core/actions/getAnnouncements";
import { DashboardView } from "@/modules/dashboard/components/DashboardView";
import DashboardFilters from "@/components/admin/DashboardFilters";

export default async function WebappDashboard({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const session = await auth();
  const roles = (session?.user?.roles as string[]) || [];
  const allowedRoles = ['admin', 'manager', 'super-manager'];
  const hasAccess = roles.some(role => allowedRoles.includes(role));

  if (!hasAccess) {
    redirect("/webapp/portal");
  }

  const payload = await getPayloadClient();
  const resolvedSearchParams = await searchParams;

  // Parse Date Range
  const range = typeof resolvedSearchParams.range === 'string' ? resolvedSearchParams.range : 'this-month';
  const customStart = typeof resolvedSearchParams.startDate === 'string' ? resolvedSearchParams.startDate : undefined;
  const customEnd = typeof resolvedSearchParams.endDate === 'string' ? resolvedSearchParams.endDate : undefined;

  const { start: startDate, end: endDate } = getDateRange(range, customStart, customEnd);

  // Parallel Data Fetching
  const [
    revenueStats,
    customerStats,
    reviewStats,
    treatmentStats,
    marketingStats,
    recentBookings,
    recentOrders,
    financeSettings,
    topServices,
    topProducts,
    topStaff,
    announcements
  ] = await Promise.all([
    getRevenueStats(startDate, endDate),
    getCustomerStats(startDate, endDate),
    getReviewStats(startDate, endDate),
    getTreatmentStats(startDate, endDate),
    getMarketingStats(startDate, endDate),
    payload.find({
      collection: "bookings",
      where: {
        startTime: { greater_than_equal: startDate.toISOString() }
      },
      sort: "-startTime",
      depth: 2,
      limit: 10,
    }),
    payload.find({
      collection: "orders",
      sort: "-createdAt",
      depth: 1,
      limit: 10,
    }),
    payload.findGlobal({
      slug: "finance-settings",
    }),
    getTopServices(),
    getTopProducts(),
    getTopStaff(),
    getAnnouncements(5)
  ]);

  // Transform Data for View
  const dashboardData = {
    revenue: revenueStats,
    bookings: recentBookings.docs,
    orders: recentOrders.docs,
    customers: customerStats,
    reviews: reviewStats,
    treatments: treatmentStats,
    marketing: marketingStats,
    topServices,
    topProducts,
    topStaff,
    announcements,
    currency: financeSettings.currency?.code || 'VND',
    recentActivities: [
      ...recentBookings.docs.map((b: any) => ({
        id: b.id,
        type: 'booking',
        title: `New Booking: ${b.customer?.fullName || 'Guest'}`,
        description: `${b.service?.name?.vi || 'Service'} at ${new Date(b.startTime).toLocaleTimeString()}`,
        timestamp: b.createdAt,
        user: { name: b.customer?.fullName }
      })),
      ...recentOrders.docs.map((o: any) => ({
        id: o.id,
        type: 'order',
        title: `New Order: ${formatCurrency(o.total, financeSettings.currency?.code || 'VND')}`,
        description: `${o.items?.length || 0} items`,
        timestamp: o.createdAt,
        user: { name: o.customer?.fullName }
      }))
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 20)
  };

  return (
    <div className="space-y-6">
      <DashboardFilters showShift={false} />
      <DashboardView data={{
        ...dashboardData,
        currency: financeSettings.currency?.code || 'VND'
      }} />
    </div>
  );
}

function formatCurrency(amount: number, currency: string = 'VND') {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency }).format(amount);
}

function getDateRange(range: string, customStart?: string, customEnd?: string) {
  const today = new Date()
  const start = new Date(today)
  const end = new Date(today)
  
  // Reset time
  start.setHours(0, 0, 0, 0)
  end.setHours(23, 59, 59, 999)

  switch (range) {
    case 'yesterday':
      start.setDate(today.getDate() - 1)
      end.setDate(today.getDate() - 1)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      break
    case 'this-week':
      const day = today.getDay() || 7 // Get current day number, converting Sun. to 7
      start.setDate(today.getDate() - day + 1) // Set to Monday
      start.setHours(0, 0, 0, 0)
      // end is already today end of day
      break
    case 'last-week':
      const dayLast = today.getDay() || 7
      start.setDate(today.getDate() - dayLast - 6)
      start.setHours(0, 0, 0, 0)
      end.setDate(today.getDate() - dayLast)
      end.setHours(23, 59, 59, 999)
      break
    case 'this-month':
      start.setDate(1)
      start.setHours(0, 0, 0, 0)
      break
    case 'last-month':
      start.setMonth(today.getMonth() - 1)
      start.setDate(1)
      start.setHours(0, 0, 0, 0)
      end.setDate(0) // Last day of previous month (which is actually 0th day of current month in JS Date logic if we didn't change month of 'end' yet... wait. new Date(year, month, 0) is last day of previous month.
      // Here 'end' is today.
      // Let's fix last-month logic carefully.
      const lastMonth = new Date(today)
      lastMonth.setMonth(today.getMonth() - 1)
      start.setFullYear(lastMonth.getFullYear(), lastMonth.getMonth(), 1)
      
      const endLastMonth = new Date(today)
      endLastMonth.setDate(0) // Last day of previous month
      end.setFullYear(endLastMonth.getFullYear(), endLastMonth.getMonth(), endLastMonth.getDate())
      end.setHours(23, 59, 59, 999)
      break
    case 'custom':
      if (customStart) {
          const s = new Date(customStart)
          if (!isNaN(s.getTime())) {
              start.setTime(s.getTime())
              start.setHours(0,0,0,0)
          }
      }
      if (customEnd) {
          const e = new Date(customEnd)
          if (!isNaN(e.getTime())) {
              end.setTime(e.getTime())
              end.setHours(23,59,59,999)
          }
      }
      break
    case 'today':
    default:
      // Default is today
      break
  }
  return { start, end }
}

