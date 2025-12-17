'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, RefreshCw, CheckCircle2, XCircle, AlertTriangle, Server, Database, Shield, Activity } from 'lucide-react';
import { DiagnosticReport } from '@/modules/core/types/diagnostics';

export default function SystemHealthPage() {
  const [report, setReport] = useState<DiagnosticReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDiagnostics = async (categories?: string[]) => {
    setLoading(true);
    setError(null);
    try {
      const query = categories ? `?categories=${categories.join(',')}` : '';
      const res = await fetch(`/api/admin/system/diagnostics${query}`);
      if (!res.ok) throw new Error('Failed to fetch diagnostics');
      const data = await res.json();
      setReport(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiagnostics();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'fail': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'warning': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'fail': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  if (!report && loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2">Running System Diagnostics...</span>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Health</h1>
          <p className="text-muted-foreground">Real-time system diagnostics and performance metrics.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={() => fetchDiagnostics(['metrics'])} disabled={loading}>
                Update Metrics Only
            </Button>
            <Button onClick={() => fetchDiagnostics()} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
            Run Full Diagnostics
            </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {report && (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Status</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold capitalize">{report.status}</div>
                <p className="text-xs text-muted-foreground">
                  {report.summary.passed} passed, {report.summary.failed} failed
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Uptime</CardTitle>
                <Server className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {report.systemInfo ? Math.floor(report.systemInfo.uptime / 60) : 0}m
                </div>
                <p className="text-xs text-muted-foreground">
                  Node {report.systemInfo?.nodeVersion}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {report.systemInfo ? Math.round(report.systemInfo.memoryUsage.heapUsed / 1024 / 1024) : 0} MB
                </div>
                <p className="text-xs text-muted-foreground">
                  of {report.systemInfo ? Math.round(report.systemInfo.memoryUsage.heapTotal / 1024 / 1024) : 0} MB Total
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Security</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {report.checks.find(c => c.category === 'security' && c.status === 'fail') ? 'Risk' : 'Secure'}
                </div>
                <p className="text-xs text-muted-foreground">
                  Admin & Env Checks
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="metrics">Metrics</TabsTrigger>
              <TabsTrigger value="checks">Detailed Checks</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
                {/* Module Health Overview */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {report.metrics && Object.entries(report.metrics.modules).map(([module, count]) => (
                        <Card key={module}>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">{module}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{count}</div>
                                <p className="text-xs text-muted-foreground">Total Records</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </TabsContent>

            <TabsContent value="metrics" className="space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Collection Metrics</CardTitle>
                        <CardDescription>Document counts across all system collections.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            {report.metrics && Object.entries(report.metrics.collections).map(([collection, count]) => (
                                <div key={collection} className="flex items-center justify-between p-4 border rounded-lg">
                                    <span className="font-medium capitalize">{collection.replace('-', ' ')}</span>
                                    <Badge variant="secondary">{count}</Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="checks" className="space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Diagnostic Checks</CardTitle>
                        <CardDescription>Detailed results of all system health checks.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ScrollArea className="h-[600px] pr-4">
                            <div className="space-y-4">
                                {report.checks.map((check, index) => (
                                    <div key={index} className={`flex items-start space-x-4 p-4 border rounded-lg ${getStatusColor(check.status)}`}>
                                        <div className="mt-1">{getStatusIcon(check.status)}</div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <h4 className="font-semibold">{check.name}</h4>
                                                <Badge variant="outline" className="capitalize">{check.category}</Badge>
                                            </div>
                                            <p className="text-sm mt-1">{check.message}</p>
                                            {check.details && (
                                                <pre className="mt-2 p-2 bg-black/5 rounded text-xs overflow-x-auto">
                                                    {JSON.stringify(check.details, null, 2)}
                                                </pre>
                                            )}
                                            {check.latencyMs && (
                                                <p className="text-xs mt-1 text-muted-foreground">Latency: {check.latencyMs}ms</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
