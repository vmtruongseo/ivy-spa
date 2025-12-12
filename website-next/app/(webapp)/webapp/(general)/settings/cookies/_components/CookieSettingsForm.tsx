'use client';

import React, { useState, useTransition } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { updateTrackingSettings } from "@/actions/settings"; // We need to create this action
import { Loader2 } from "lucide-react";

interface CookieSettingsFormProps {
  initialData: any;
}

export default function CookieSettingsForm({ initialData }: CookieSettingsFormProps) {
  const [isPending, startTransition] = useTransition();
  const [formData, setFormData] = useState({
    fbPixelId: initialData.fbPixelId || '',
    googleAnalyticsId: initialData.googleAnalyticsId || '',
    gtmId: initialData.gtmId || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const result = await updateTrackingSettings(formData);
        if (result.success) {
          toast.success("Settings updated successfully");
        } else {
          toast.error("Failed to update settings");
        }
      } catch (error) {
        toast.error("An error occurred");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Tracking IDs</CardTitle>
          <CardDescription>
            Enter your tracking IDs below. Leave blank to disable specific trackers.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fbPixelId">Facebook Pixel ID</Label>
            <Input 
              id="fbPixelId" 
              name="fbPixelId" 
              placeholder="e.g. 1234567890" 
              value={formData.fbPixelId} 
              onChange={handleChange} 
            />
            <p className="text-xs text-muted-foreground">
              Found in Facebook Events Manager.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="googleAnalyticsId">Google Analytics ID</Label>
            <Input 
              id="googleAnalyticsId" 
              name="googleAnalyticsId" 
              placeholder="e.g. G-XXXXXXXXXX" 
              value={formData.googleAnalyticsId} 
              onChange={handleChange} 
            />
            <p className="text-xs text-muted-foreground">
              Measurement ID from Google Analytics 4 property.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gtmId">Google Tag Manager ID</Label>
            <Input 
              id="gtmId" 
              name="gtmId" 
              placeholder="e.g. GTM-XXXXXXX" 
              value={formData.gtmId} 
              onChange={handleChange} 
            />
            <p className="text-xs text-muted-foreground">
              Container ID from Google Tag Manager.
            </p>
          </div>

          <div className="pt-4">
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
