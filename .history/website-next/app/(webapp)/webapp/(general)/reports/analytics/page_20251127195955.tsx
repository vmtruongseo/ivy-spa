import { 
    getRevenueStats, 
    getTopServices, 
    getTopProducts, 
    getTopStaff, 
    getTopLocations,
    getServiceCategoryStats,
    getProductCategoryStats,
    getCustomerStats,
    getBookingStats
} from "@/src/modules/analytics/actions/stats"
import { AnalyticsDashboard } from "@/src/modules/analytics/components/AnalyticsDashboard"

export default async function AnalyticsPage() {
    const today = new Date()
    const lastMonth = new Date()
    lastMonth.setMonth(today.getMonth() - 1)

    const [
        revenueData, 
        topServices, 
        topProducts, 
        topStaff, 
        topLocations,
        serviceCategories,
        productCategories,
        customerStats,
        bookingStats
    ] = await Promise.all([
        getRevenueStats(lastMonth, today),
        getTopServices(),
        getTopProducts(),
        getTopStaff(),
        getTopLocations(),
        getServiceCategoryStats(),
        getProductCategoryStats(),
        getCustomerStats(),
        getBookingStats()
    ])

    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-3xl font-bold font-playfair text-ivy-primary">Analytics & Reports</h1>
                <p className="text-gray-500">Detailed insights into your business performance</p>
            </div>

            <AnalyticsDashboard 
                revenueData={revenueData}
                topServices={topServices}
                topProducts={topProducts}
                topStaff={topStaff}
                topLocations={topLocations}
                serviceCategories={serviceCategories}
                productCategories={productCategories}
                customerStats={customerStats}
                bookingStats={bookingStats}
            />
        </div>
    )
}
