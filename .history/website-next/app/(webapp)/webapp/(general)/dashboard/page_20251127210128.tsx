import { getPayloadClient } from "@/lib/payload";
import { 
  getRevenueStats, 
  getCustomerStats, 
  getReviewStats, 
  getTreatmentStats, 
  getMarketingStats 
} from "@/modules/analytics/actions/stats";
import { DashboardView } from "@/modules/dashboard/components/DashboardView";

export default async function WebappDashboard() {
  const payload = await getPayloadClient();

  // Date Ranges
  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  // Parallel Data Fetching
  const [
    revenueStats,
    customerStats,
    reviewStats,
    treatmentStats,
    marketingStats,
    recentBookings,
    recentOrders,
    financeSettings
  ] = await Promise.all([
    getRevenueStats(startOfMonth, endOfDay),
    getCustomerStats(),
    getReviewStats(),
    getTreatmentStats(),
    getMarketingStats(),
    payload.find({
      collection: "bookings",
      where: {
        startTime: { greater_than_equal: startOfDay.toISOString() }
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

  return <DashboardView data={{
    ...dashboardData,
    currency: financeSettings.currency?.code || 'VND'
  }} />;
}

function formatCurrency(amount: number, currency: string = 'VND') {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency }).format(amount);
}

