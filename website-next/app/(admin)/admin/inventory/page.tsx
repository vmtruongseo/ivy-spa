import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Search, Filter, AlertTriangle, Package } from "lucide-react";
import { Input } from "@/components/ui/input";

export const metadata = {
  title: 'Inventory Management | IVY Admin',
};

export default async function InventoryPage() {
  const payload = await getPayloadClient();
  
  const { docs: stockLevels } = await payload.find({
    collection: 'stock-levels',
    limit: 100,
    depth: 2,
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-playfair font-bold text-gray-800">Inventory</h2>
          <p className="text-gray-500">Manage stock levels across all branches</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
                Transfer Stock
            </Button>
            <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2">
                <Plus size={18} />
                Add Item
            </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                    <Package size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Total Items</p>
                    <h3 className="text-2xl font-bold text-gray-900">{stockLevels.length}</h3>
                </div>
            </CardContent>
        </Card>
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-red-100 text-red-600 rounded-lg">
                    <AlertTriangle size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Low Stock Alerts</p>
                    <h3 className="text-2xl font-bold text-gray-900">
                        {stockLevels.filter((s: any) => (s.quantity || 0) < (s.minThreshold || 0)).length}
                    </h3>
                </div>
            </CardContent>
        </Card>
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
              {stockLevels.map((stock: any) => {
                const isLow = (stock.quantity || 0) < (stock.minThreshold || 0);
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
                    {stock.branch?.name || 'Unknown Branch'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-900">
                    {stock.quantity} {stock.item?.unit}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    {isLow ? (
                        <Badge variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-200 border-red-200">Low Stock</Badge>
                    ) : (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">In Stock</Badge>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <Button variant="ghost" size="sm" className="text-ivy-primary hover:text-ivy-primary hover:bg-ivy-primary/5">
                      Adjust
                    </Button>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
