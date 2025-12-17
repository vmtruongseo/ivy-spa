'use client'

import React from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { UsageAnalytics } from './analytics/UsageAnalytics'
import { CardList } from './admin/CardList'
import { NFCWriter } from './writer/NFCWriter'
import { BatchOperationsDashboard, BatchProvider } from './bulk/BatchOperations'
import { InventoryList } from './inventory/InventoryList'
import { CardRequestList } from './issuance/CardRequestList'
import { BulkPrintPage } from './print/BulkPrintPage'
import { TransactionHistory } from './history/TransactionHistory'
import { ShortLinks } from './links/ShortLinks'
import NFCDeviceManager from './tools/NFCDeviceManager'
import { NFCHelpCenter } from './help/NFCHelpCenter'
import { 
    LayoutDashboard, 
    CreditCard, 
    PenTool, 
    BarChart3, 
    Layers, 
    Package, 
    FileInput, 
    Printer,
    History,
    Link as LinkIcon,
    Wrench,
    HelpCircle
} from 'lucide-react'

export const NFCDashboard = () => {
    return (
        <BatchProvider>
            <div className="container mx-auto p-6 space-y-8">
                <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold tracking-tight">NFC Management</h1>
                    <p className="text-muted-foreground">
                        Manage NFC cards, inventory, issuance, and analytics.
                    </p>
                </div>

                <Tabs defaultValue="overview" className="space-y-4">
                    <TabsList className="grid w-full grid-cols-4 h-auto">
                        <TabsTrigger value="overview" className="flex flex-col gap-1 py-2">
                            <LayoutDashboard className="h-4 w-4" />
                            <span className="text-xs">Overview</span>
                        </TabsTrigger>
                        <TabsTrigger value="operations" className="flex flex-col gap-1 py-2">
                            <CreditCard className="h-4 w-4" />
                            <span className="text-xs">Operations</span>
                        </TabsTrigger>
                        <TabsTrigger value="management" className="flex flex-col gap-1 py-2">
                            <Package className="h-4 w-4" />
                            <span className="text-xs">Management</span>
                        </TabsTrigger>
                        <TabsTrigger value="system" className="flex flex-col gap-1 py-2">
                            <Wrench className="h-4 w-4" />
                            <span className="text-xs">System</span>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                        <UsageAnalytics />
                    </TabsContent>

                    <TabsContent value="operations" className="space-y-4">
                        <Tabs defaultValue="cards" className="w-full">
                            <TabsList className="w-full justify-start">
                                <TabsTrigger value="cards">Active Cards</TabsTrigger>
                                <TabsTrigger value="requests">Requests</TabsTrigger>
                                <TabsTrigger value="writer">Write / Issue</TabsTrigger>
                            </TabsList>
                            <div className="mt-4">
                                <TabsContent value="cards"><CardList /></TabsContent>
                                <TabsContent value="requests"><CardRequestList /></TabsContent>
                                <TabsContent value="writer"><NFCWriter /></TabsContent>
                            </div>
                        </Tabs>
                    </TabsContent>

                    <TabsContent value="management" className="space-y-4">
                        <Tabs defaultValue="inventory" className="w-full">
                            <TabsList className="w-full justify-start">
                                <TabsTrigger value="inventory">Inventory</TabsTrigger>
                                <TabsTrigger value="batch">Batch Operations</TabsTrigger>
                                <TabsTrigger value="print">Bulk Print</TabsTrigger>
                            </TabsList>
                            <div className="mt-4">
                                <TabsContent value="inventory"><InventoryList /></TabsContent>
                                <TabsContent value="batch"><BatchOperationsDashboard /></TabsContent>
                                <TabsContent value="print"><BulkPrintPage /></TabsContent>
                            </div>
                        </Tabs>
                    </TabsContent>

                    <TabsContent value="system" className="space-y-4">
                        <Tabs defaultValue="history" className="w-full">
                            <TabsList className="w-full justify-start">
                                <TabsTrigger value="history">History</TabsTrigger>
                                <TabsTrigger value="links">Short Links</TabsTrigger>
                                <TabsTrigger value="tools">Device Tools</TabsTrigger>
                                <TabsTrigger value="help">Help Center</TabsTrigger>
                            </TabsList>
                            <div className="mt-4">
                                <TabsContent value="history"><TransactionHistory /></TabsContent>
                                <TabsContent value="links"><ShortLinks /></TabsContent>
                                <TabsContent value="tools">
                                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                        <NFCDeviceManager />
                                    </div>
                                </TabsContent>
                                <TabsContent value="help"><NFCHelpCenter /></TabsContent>
                            </div>
                        </Tabs>
                    </TabsContent>
                </Tabs>
            </div>
        </BatchProvider>
    )
}

