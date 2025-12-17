'use client'

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, UploadCloud, DownloadCloud, MapPin } from "lucide-react";
import { toast } from "sonner";
import { triggerServiceSync, triggerProductSync, triggerReviewFetch, getGmbSettings } from '../actions/gmb-actions';

export function GmbSyncDashboard() {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const data = await getGmbSettings();
    setSettings(data);
  };

  const handleSyncServices = async () => {
    setLoading(true);
    try {
      const res = await triggerServiceSync();
      if (res.success) {
        toast.success("Services synced successfully!");
      } else {
        toast.error("Failed to sync services: " + res.message);
      }
    } catch (e) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleSyncProducts = async () => {
    setLoading(true);
    try {
      const res = await triggerProductSync();
      if (res.success) {
        toast.success("Products synced successfully!");
      } else {
        toast.error("Failed to sync products: " + res.message);
      }
    } catch (e) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleFetchReviews = async () => {
    setLoading(true);
    try {
      const res = await triggerReviewFetch();
      if (res.success) {
        toast.success("Reviews fetched successfully!");
      } else {
        toast.error("Failed to fetch reviews: " + res.message);
      }
    } catch (e) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (!settings) return <div>Loading settings...</div>;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-500" />
            Connection Status
          </CardTitle>
          <CardDescription>Google Business Profile</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Status:</span>
              <Badge variant={settings.enabled ? "default" : "destructive"}>
                {settings.enabled ? "Connected" : "Disabled"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Location ID:</span>
              <span className="text-sm text-muted-foreground">{settings.locationId || 'Not Configured'}</span>
            </div>
            {settings.lastSync && (
                <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Last Sync:</span>
                <span className="text-sm text-muted-foreground">{new Date(settings.lastSync).toLocaleString()}</span>
                </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UploadCloud className="h-5 w-5 text-green-500" />
            Push Content
          </CardTitle>
          <CardDescription>Sync Webapp data to Google</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button 
            onClick={handleSyncServices} 
            disabled={loading || !settings.enabled} 
            className="w-full justify-start"
            variant="outline"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Sync Services
          </Button>
          <Button 
            onClick={handleSyncProducts} 
            disabled={loading || !settings.enabled} 
            className="w-full justify-start"
            variant="outline"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Sync Products
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DownloadCloud className="h-5 w-5 text-orange-500" />
            Pull Reviews
          </CardTitle>
          <CardDescription>Fetch latest reviews from Google</CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={handleFetchReviews} 
            disabled={loading || !settings.enabled} 
            className="w-full justify-start"
          >
            <DownloadCloud className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Fetch Latest Reviews
          </Button>
          <p className="text-xs text-muted-foreground mt-4">
            Reviews are automatically fetched daily. Use this for immediate updates.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
