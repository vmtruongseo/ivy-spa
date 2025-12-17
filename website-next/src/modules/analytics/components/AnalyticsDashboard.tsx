"use client"

import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DollarSign, Activity, ShoppingBag, Users, Printer } from "lucide-react"
import { StaffPerformanceView } from "./StaffPerformanceView"
import { RoomUtilizationView } from "./RoomUtilizationView"
import { CustomerSegmentsView } from "./CustomerSegmentsView"
import { RevenueReports } from "./RevenueReports"
import { ServicePerformance } from "./ServicePerformance"
import { ProductSales } from "./ProductSales"
import { BranchComparison } from "./BranchComparison"
import { SupportAnalytics } from "./SupportAnalytics"
import FinancialReports from "./FinancialReports"
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function AnalyticsDashboard({ 
    revenueData, 
    topServices, 
    topProducts, 
    topStaff, 
    topLocations,
    serviceCategories,
    productCategories,
    customerStats,
    bookingStats,
    supportStats
}: any) {
    const { data: finance } = useSWR('/api/globals/finance-settings', fetcher);
    // Handle currency as object (group) or string (legacy)
    const currencyCode = typeof finance?.currency === 'string' 
        ? finance.currency 
        : finance?.currency?.code || 'CAD';

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode }).format(amount);
    };

    const componentRef = useRef(null);
    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: `Analytics Report - ${new Date().toISOString().split('T')[0]}`,
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                <Button onClick={() => handlePrint()} variant="outline" className="gap-2">
                    <Printer className="w-4 h-4" />
                    Export PDF
                </Button>
            </div>

            <div ref={componentRef} className="space-y-6 p-1">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(revenueData.totalRevenue)}</div>
                        <p className="text-xs text-muted-foreground">
                            +{revenueData.growth}% from last month
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Service Sales</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(revenueData.serviceRevenue)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Product Sales</CardTitle>
                        <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(revenueData.productRevenue)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">New Customers</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{customerStats?.newCustomers || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            {customerStats?.returningCustomers || 0} returning
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="services">Services</TabsTrigger>
                    <TabsTrigger value="products">Products</TabsTrigger>
                    <TabsTrigger value="staff">Staff</TabsTrigger>
                    <TabsTrigger value="locations">Locations</TabsTrigger>
                    <TabsTrigger value="customers">Customers</TabsTrigger>
                    <TabsTrigger value="operations">Operations</TabsTrigger>
                    <TabsTrigger value="financials">Financials</TabsTrigger>
                    <TabsTrigger value="support">Support</TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="space-y-4">
                    <RevenueReports revenueData={revenueData} currencyCode={currencyCode} />
                </TabsContent>
                <TabsContent value="services" className="space-y-4">
                    <ServicePerformance 
                        topServices={topServices} 
                        serviceCategories={serviceCategories} 
                        currencyCode={currencyCode} 
                    />
                </TabsContent>
                <TabsContent value="products" className="space-y-4">
                    <ProductSales 
                        topProducts={topProducts} 
                        productCategories={productCategories} 
                        currencyCode={currencyCode} 
                    />
                </TabsContent>
                <TabsContent value="staff" className="space-y-4">
                    <StaffPerformanceView />
                </TabsContent>
                <TabsContent value="locations" className="space-y-4">
                    <BranchComparison topLocations={topLocations} currencyCode={currencyCode} />
                </TabsContent>
                <TabsContent value="customers" className="space-y-4">
                    <CustomerSegmentsView />
                </TabsContent>
                <TabsContent value="operations" className="space-y-4">
                    <RoomUtilizationView />
                </TabsContent>
                <TabsContent value="financials" className="space-y-4">
                    <FinancialReports />
                </TabsContent>
                <TabsContent value="support" className="space-y-4">
                    <SupportAnalytics supportStats={supportStats} />
                </TabsContent>
            </Tabs>
            </div>
        </div>
    )
}
