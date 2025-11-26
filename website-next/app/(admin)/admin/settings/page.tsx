import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Save, Bell, Globe, Lock, Mail } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export const metadata = {
  title: 'System Settings | IVY Admin',
};

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-playfair font-bold text-gray-800">Settings</h2>
          <p className="text-gray-500">Manage system preferences and configurations</p>
        </div>
        <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2">
            <Save size={18} />
            Save Changes
        </Button>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader>
            <div className="flex items-center gap-2">
                <Globe className="text-ivy-primary" size={20} />
                <CardTitle>General Information</CardTitle>
            </div>
            <CardDescription>Basic details about the spa and website</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="siteName">Site Name</Label>
                    <Input id="siteName" defaultValue="IVY Beauty & Spa" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="supportEmail">Support Email</Label>
                    <Input id="supportEmail" defaultValue="contact@ivyspa.vn" />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="address">Main Address</Label>
                <Input id="address" defaultValue="123 Nguyen Van Linh, Da Nang" />
            </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm">
        <CardHeader>
            <div className="flex items-center gap-2">
                <Bell className="text-ivy-primary" size={20} />
                <CardTitle>Notifications</CardTitle>
            </div>
            <CardDescription>Configure how you receive alerts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                    <Label className="text-base">New Booking Alerts</Label>
                    <p className="text-sm text-gray-500">Receive an email when a new booking is made</p>
                </div>
                <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                    <Label className="text-base">Low Stock Warnings</Label>
                    <p className="text-sm text-gray-500">Get notified when inventory items fall below threshold</p>
                </div>
                <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                    <Label className="text-base">Daily Reports</Label>
                    <p className="text-sm text-gray-500">Receive a daily summary of sales and bookings</p>
                </div>
                <Switch />
            </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm">
        <CardHeader>
            <div className="flex items-center gap-2">
                <Lock className="text-ivy-primary" size={20} />
                <CardTitle>Security & Access</CardTitle>
            </div>
            <CardDescription>Manage security settings and API access</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                    <Label className="text-base">Two-Factor Authentication</Label>
                    <p className="text-sm text-gray-500">Require 2FA for all admin accounts</p>
                </div>
                <Switch />
            </div>
            <div className="pt-4">
                <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                    Reset All Sessions
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
