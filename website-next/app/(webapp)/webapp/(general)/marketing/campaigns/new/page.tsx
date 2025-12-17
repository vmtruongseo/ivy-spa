import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

export default function NewCampaignPage() {
  return (
    <div className="space-y-6 p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/webapp/marketing?tab=campaigns">
            <Button variant="ghost" size="icon">
                <ArrowLeft className="w-4 h-4" />
            </Button>
        </Link>
        <div>
            <h1 className="text-2xl font-bold">Create New Campaign</h1>
            <p className="text-muted-foreground">Design and schedule a new marketing campaign.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Campaign Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="name">Campaign Name</Label>
                <Input id="name" placeholder="e.g., Summer Sale 2025" />
            </div>
            
            <div className="grid gap-2">
                <Label htmlFor="type">Campaign Type</Label>
                <select className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <option value="email">Email Marketing</option>
                    <option value="sms">SMS Blast</option>
                    <option value="push">Push Notification</option>
                    <option value="social">Social Media Post</option>
                </select>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="content">Content</Label>
                <Textarea id="content" placeholder="Enter your campaign message..." className="min-h-[150px]" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input id="startDate" type="date" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="endDate">End Date</Label>
                    <Input id="endDate" type="date" />
                </div>
            </div>

            <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline">Cancel</Button>
                <Button className="gap-2">
                    <Save className="w-4 h-4" /> Save Draft
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
