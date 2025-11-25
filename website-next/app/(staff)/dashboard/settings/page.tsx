import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Globe, DollarSign, Save } from "lucide-react";

export const metadata = {
  title: 'System Settings | IVY Spa',
};

export default function SettingsPage() {
  return (
    <div className="h-full p-6 flex flex-col bg-ivy-body-bg overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ivy-ink font-playfair mb-2">System Settings</h1>
        <p className="text-gray-500 font-futura">Manage your application preferences and defaults.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl">
        {/* Localization Settings */}
        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg font-playfair text-ivy-ink">Localization</CardTitle>
                <CardDescription className="font-futura">Set your default language and region.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="language" className="font-montserrat font-bold text-ivy-ink">Default Language</Label>
              <Select defaultValue="en">
                <SelectTrigger id="language" className="font-futura">
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English (US)</SelectItem>
                  <SelectItem value="vi">Tiếng Việt</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-400 font-futura">This will be the default language for the admin interface.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone" className="font-montserrat font-bold text-ivy-ink">Timezone</Label>
              <Select defaultValue="asia_hcm">
                <SelectTrigger id="timezone" className="font-futura">
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asia_hcm">Asia/Ho_Chi_Minh (GMT+7)</SelectItem>
                  <SelectItem value="america_toronto">America/Toronto (EST)</SelectItem>
                  <SelectItem value="utc">UTC</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Currency Settings */}
        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg font-playfair text-ivy-ink">Currency</CardTitle>
                <CardDescription className="font-futura">Configure pricing and currency display.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="currency" className="font-montserrat font-bold text-ivy-ink">Default Currency</Label>
              <Select defaultValue="CAD">
                <SelectTrigger id="currency" className="font-futura">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CAD">Canadian Dollar (CAD)</SelectItem>
                  <SelectItem value="VND">Vietnamese Dong (VND)</SelectItem>
                  <SelectItem value="USD">US Dollar (USD)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-400 font-futura">This currency will be used for all transactions and reports.</p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-600">Example Display:</span>
                <span className="font-montserrat font-bold text-ivy-ink">$1,250.00 CAD</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Exchange Rate:</span>
                <span className="font-futura text-gray-500">1 CAD = 18,500 VND</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white px-8 shadow-lg shadow-ivy-primary/20">
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>
    </div>
  );
}
