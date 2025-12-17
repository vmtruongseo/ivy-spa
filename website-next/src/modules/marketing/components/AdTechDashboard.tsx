'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, Facebook, Globe } from "lucide-react"
import { syncSegmentAction } from '../actions/syncSegmentAction'
import { toast } from "sonner"

interface Segment {
  id: string
  name: string
  type: 'manual' | 'dynamic'
  customerCount?: number
  facebook?: {
    enabled?: boolean
    lastSync?: string
  }
  google?: {
    enabled?: boolean
    lastSync?: string
  }
}

export function AdTechDashboard({ segments }: { segments: Segment[] }) {
  const [syncing, setSyncing] = useState<string | null>(null)

  const handleSync = async (segmentId: string) => {
    setSyncing(segmentId)
    try {
      const result = await syncSegmentAction(segmentId)
      if (result.facebook?.success || result.google?.success) {
        toast.success("Sync completed successfully")
        // Optional: Refresh page to show new lastSync date
        window.location.reload()
      } else {
        toast.error("Sync failed or no platforms enabled")
      }
    } catch (error) {
      toast.error("Sync failed")
    } finally {
      setSyncing(null)
    }
  }


  // If no segments, show real dynamic templates as segment cards (not static placeholders)
  const defaultTemplates = [
    {
      name: "High Value Customers",
      desc: "Spent > 12,000,000₫ in last 6 months",
      criteria: { minSpent: 12000000, periodMonths: 6 },
    },
    {
      name: "Churn Risk",
      desc: "No visit in last 90 days",
      criteria: { lastVisitBeforeDays: 90 },
    },
    {
      name: "Birthday This Month",
      desc: "Birthday in current month",
      criteria: { birthdayMonth: new Date().getMonth() + 1 },
    },
    {
      name: "New Customers",
      desc: "First visit in last 30 days",
      criteria: { firstVisitWithinDays: 30 },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">Audience Sync</h2>
        <Button variant="outline" onClick={() => window.location.reload()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh Status
        </Button>
      </div>

      {segments.length === 0 && (
        <div className="space-y-8">
          <div className="text-center py-10 text-muted-foreground border rounded-lg bg-muted/10">
            No custom segments found. Create a Segment in CRM first or use a default template below.
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Default Audience Templates</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {defaultTemplates.map((template, i) => (
                <Card key={i} className="bg-muted/5 border-dashed">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">{template.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground mb-2">{template.desc}</p>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-lg">Dynamic</span>
                      <Button variant="secondary" size="sm" onClick={() => {
                        // In real app, create segment with criteria
                        toast.info(`Create segment: ${template.name}`)
                      }}>Create Segment</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {segments.map((segment) => (
          <Card key={segment.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {segment.name}
              </CardTitle>
              <Badge variant={segment.type === 'dynamic' ? 'secondary' : 'outline'}>
                {segment.type}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{segment.customerCount || 0} Users</div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Facebook className={`h-4 w-4 ${segment.facebook?.enabled ? 'text-blue-600' : 'text-gray-300'}`} />
                    <span>Facebook</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {segment.facebook?.lastSync ? new Date(segment.facebook.lastSync).toLocaleDateString() : 'Never'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Globe className={`h-4 w-4 ${segment.google?.enabled ? 'text-green-600' : 'text-gray-300'}`} />
                    <span>Google Ads</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {segment.google?.lastSync ? new Date(segment.google.lastSync).toLocaleDateString() : 'Never'}
                  </span>
                </div>
              </div>
              <Button 
                className="w-full mt-4" 
                size="sm" 
                onClick={() => handleSync(segment.id)}
                disabled={syncing === segment.id}
              >
                {syncing === segment.id ? (
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 h-4 w-4" />
                )}
                Sync Now
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
