import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Filter, AlertTriangle, Package, History, ArrowRightLeft } from "lucide-react";
import SearchInput from "@/components/admin/SearchInput";
import InventoryActions from "@/modules/sales/components/Inventory/InventoryActions";
import QuickStockAdjust from "@/modules/sales/components/Inventory/QuickStockAdjust";
import InventoryFilters from "@/modules/sales/components/Inventory/InventoryFilters";
import InventoryItemActions from "@/modules/sales/components/Inventory/InventoryItemActions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DashboardFilters from "@/components/admin/DashboardFilters";
import ListPagination from "@/components/admin/ListPagination";
import { getDateRange } from "@/lib/date-utils";
import { format } from "date-fns";
import SyncInventoryButton from "./SyncInventoryButton";

export const metadata = {
  title: 'Inventory Management | IVY Webapp',
};

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    page?: string;
    range?: string;
    startDate?: string;
    endDate?: string;
    branch?: string;
    status?: string;
    type?: string;
    supplier?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || '';
  const currentPage = Number(resolvedParams?.page) || 1;
  const range = resolvedParams?.range || 'this-month';
  const branch = resolvedParams?.branch || 'all';
  const status = resolvedParams?.status || 'all';
  const type = resolvedParams?.type || 'all';
  const supplier = resolvedParams?.supplier || 'all';

  let start: Date;
  let end: Date;

  if (range === 'custom' && resolvedParams?.startDate && resolvedParams?.endDate) {
    start = new Date(resolvedParams.startDate);
    end = new Date(resolvedParams.endDate);
    // Set to start/end of day
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
  } else {
    const dates = getDateRange(range, 'all');
    start = new Date(dates.start);
    end = new Date(dates.end);
  }

  const payload = await getPayloadClient();

  // Fetch locations and items for actions
  const { docs: locations } = await payload.find({
    collection: 'locations',
    pagination: false,
  });

  const { docs: allItems } = await payload.find({
    collection: 'products',
    limit: 1000,
    sort: 'name',
  });

  const { docs: suppliers } = await payload.find({
    collection: 'suppliers',
    limit: 100,
    sort: 'name',
  });

  // --- Logic for Current Stock ---
  let stockWhere: any = {};

  if (query || type !== 'all' || supplier !== 'all') {
    let itemWhere: any = {};

    if (query) {
      itemWhere['or'] = [
        { name: { like: query } },
        { sku: { like: query } }
      ];
    }

    if (type !== 'all') {
      itemWhere['type'] = { equals: type };
    }

    if (supplier !== 'all') {
      itemWhere['supplier'] = { equals: supplier };
    }

    const { docs: items } = await payload.find({
      collection: 'products',
      where: itemWhere,
      limit: 1000,
    });

    const itemIds = items.map(item => item.id);

    if (itemIds.length > 0) {
      stockWhere['item'] = { in: itemIds };
    } else {
      stockWhere['id'] = { equals: 'non-existent-id' };
    }
  }

  if (branch !== 'all') {
    stockWhere['location'] = { equals: branch };
  }

  const { docs: stockLevels, totalDocs: totalStockDocs } = await payload.find({
    collection: 'stock-levels',
    where: stockWhere,
    limit: 50,
    page: currentPage,
    depth: 2,
  });

  const { totalDocs: totalItems } = await payload.find({
    collection: 'stock-levels',
    limit: 0,
  });

  // --- Logic for Stock History ---
  const { docs: movements } = await payload.find({
    collection: 'stock-movements',
    where: {
      createdAt: {
        greater_than_equal: start,
        less_than_equal: end,
      }
    },
    limit: 100,
    sort: '-createdAt',
    depth: 2,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-playfair font-bold text-gray-900">Inventory Management</h1>
          <p className="text-gray-500">Track stock levels, movements, and suppliers across all branches.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href="/webapp/inventory/purchase-orders">Purchase Orders</a>
          </Button>
          <SyncInventoryButton />
          <InventoryActions
            locations={locations.map(l => ({ id: l.id, name: l.name }))}
            items={allItems.map(i => ({ id: i.id, name: i.name }))}
            stockData={stockLevels}
          />
        </div>
      </div>

      <Tabs defaultValue="stock" className="space-y-6">
        <TabsList>
          <TabsTrigger value="stock" className="gap-2"><Package size={16} /> Current Stock</TabsTrigger>
          <TabsTrigger value="history" className="gap-2"><History size={16} /> Stock History</TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-white border-none shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                  <Package size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Total Stock Entries</p>
                  <h3 className="text-2xl font-bold text-gray-900">{totalItems}</h3>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-4 items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
            <SearchInput placeholder="Search by item name or SKU..." />
            <InventoryFilters
              locations={locations.map(l => ({ id: l.id, name: l.name }))}
              suppliers={suppliers.map(s => ({ id: s.id, name: s.name }))}
            />
          </div>

          <Card className="border-none shadow-sm">
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Item Name</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Branch</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Quantity</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Status</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {stockLevels.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No stock items found matching "{query}"
                      </td>
                    </tr>
                  ) : (
                    stockLevels.map((stock: any) => {
                      const isLow = (stock.quantity || 0) < (stock.minThreshold || 0);

                      if (status === 'low' && !isLow) return null;
                      if (status === 'out' && (stock.quantity || 0) > 0) return null;

                      return (
                        <tr key={stock.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-gray-500">
                                <Package size={16} />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{stock.item?.name || 'Unknown Item'}</p>
                                <p className="text-xs text-gray-500">SKU: {stock.item?.sku || 'N/A'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {stock.location?.name || 'Unknown Branch'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-900">
                            <QuickStockAdjust
                              stockId={stock.id}
                              currentQuantity={stock.quantity}
                              unit={stock.item?.unit || 'pcs'}
                            />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            {isLow ? (
                              <Badge variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-200 border-red-200">Low Stock</Badge>
                            ) : (
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">In Stock</Badge>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <InventoryItemActions stockId={stock.id} />
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <ListPagination
            totalPages={Math.ceil(totalStockDocs / 50)}
            currentPage={currentPage}
            totalItems={totalStockDocs}
            itemsPerPage={50}
            showingCount={stockLevels.length}
          />
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <DashboardFilters showShift={false} />

          <Card className="border-none shadow-sm">
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Item</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Type</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Quantity</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat pl-8">Details</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">User</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {movements.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        No movements found in this period
                      </td>
                    </tr>
                  ) : (
                    movements.map((move: any) => (
                      <tr key={move.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {format(new Date(move.createdAt), 'dd/MM/yyyy HH:mm')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p className="font-medium text-gray-900">{move.item?.name || 'Unknown Item'}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant="outline" className={
                            move.type === 'in' ? 'bg-green-50 text-green-700 border-green-200' :
                              move.type === 'out' ? 'bg-red-50 text-red-700 border-red-200' :
                                'bg-blue-50 text-blue-700 border-blue-200'
                          }>
                            {move.type.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-900">
                          {move.type === 'out' ? '-' : '+'}{move.quantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 pl-8">
                          {move.type === 'transfer' ? (
                            <span className="flex items-center gap-1">
                              {move.fromLocation?.name} <ArrowRightLeft size={12} /> {move.toLocation?.name}
                            </span>
                          ) : (
                            <span>{move.location?.name}</span>
                          )}
                          {move.notes && <p className="text-xs text-gray-400 mt-1">{move.notes}</p>}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {move.performedBy?.name || 'System'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
