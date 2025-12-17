'use client';

/**
 * Workflow Analytics Dashboard Component
 *
 * Created: December 2025
 *
 * @module automation/components
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Target,
  BarChart3,
  Activity,
  Settings,
} from 'lucide-react';

interface DashboardMetrics {
  overview: {
    totalExecutions: number;
    successfulExecutions: number;
    failedExecutions: number;
    successRate: number;
    activeWorkflows: number;
    averageExecutionTime: number;
  };
  trends: {
    executionChange: number;
    successRateChange: number;
    recentActivity: Array<{
      date: string;
      executions: number;
      successes: number;
      failures: number;
      averageTime: number;
    }>;
  };
  health: {
    status: 'excellent' | 'good' | 'fair' | 'poor';
    issues: string[];
  };
}

interface PerformanceReport {
  workflowId: string;
  period: {
    start: Date;
    end: Date;
  };
  metrics: {
    totalExecutions: number;
    successfulExecutions: number;
    failedExecutions: number;
    averageExecutionTime: number;
    successRate: number;
    failureRate: number;
    mostUsedActions: Array<{ actionId: string; count: number }>;
    slowestSteps: Array<{ stepId: string; averageTime: number }>;
    errorPatterns: Array<{ error: string; count: number; percentage: number }>;
  };
  recommendations: string[];
  alerts: Array<{
    type: 'warning' | 'error' | 'info';
    message: string;
    severity: 'low' | 'medium' | 'high';
  }>;
}

export function WorkflowAnalyticsDashboard() {
  const [dashboardMetrics, setDashboardMetrics] = useState<DashboardMetrics | null>(null);
  const [performanceReport, setPerformanceReport] = useState<PerformanceReport | null>(null);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadDashboardMetrics();
  }, []);

  const loadDashboardMetrics = async () => {
    try {
      const response = await fetch('/api/automation/analytics?action=dashboard_metrics');
      const data = await response.json();
      setDashboardMetrics(data.dashboardMetrics);
    } catch (error) {
      console.error('Failed to load dashboard metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPerformanceReport = async (workflowId: string) => {
    try {
      const response = await fetch(`/api/automation/analytics?action=performance_report&workflowId=${workflowId}`);
      const data = await response.json();
      setPerformanceReport(data.report);
    } catch (error) {
      console.error('Failed to load performance report:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'fair': return 'text-yellow-600';
      case 'poor': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'good': return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'fair': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'poor': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!dashboardMetrics) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Unable to Load Analytics</AlertTitle>
        <AlertDescription>
          There was an error loading the workflow analytics data. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  const { overview, trends, health } = dashboardMetrics;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Workflow Analytics</h1>
          <p className="text-muted-foreground">
            Monitor performance, identify bottlenecks, and optimize your workflows
          </p>
        </div>
        <Button onClick={loadDashboardMetrics} variant="outline">
          <BarChart3 className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Health Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {getStatusIcon(health.status)}
            System Health: {health.status.charAt(0).toUpperCase() + health.status.slice(1)}
          </CardTitle>
          <CardDescription>
            Overall status of your workflow automation system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {health.issues.length > 0 && (
            <div className="space-y-2">
              {health.issues.map((issue, index) => (
                <Alert key={index} variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{issue}</AlertDescription>
                </Alert>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Executions</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{overview.totalExecutions.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  {overview.successfulExecutions} successful, {overview.failedExecutions} failed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{overview.successRate.toFixed(1)}%</div>
                <Progress value={overview.successRate} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Workflows</CardTitle>
                <Settings className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{overview.activeWorkflows}</div>
                <p className="text-xs text-muted-foreground">
                  Currently enabled workflows
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Execution Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(overview.averageExecutionTime / 1000).toFixed(1)}s</div>
                <p className="text-xs text-muted-foreground">
                  Average time per execution
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity (Last 7 Days)</CardTitle>
              <CardDescription>Daily execution trends and success rates</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={trends.recentActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="executions" fill="#8884d8" name="Total Executions" />
                  <Bar dataKey="successes" fill="#82ca9d" name="Successful" />
                  <Bar dataKey="failures" fill="#ff7c7c" name="Failed" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Analysis</CardTitle>
              <CardDescription>
                Detailed performance metrics and bottleneck identification
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Select a specific workflow to view detailed performance analysis
                </p>
                <Button
                  className="mt-4"
                  onClick={() => setActiveTab('optimization')}
                >
                  View Optimization Recommendations
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Execution Trends</CardTitle>
              <CardDescription>
                Track performance changes over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2">
                  {trends.executionChange >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className="text-sm">
                    Executions: {trends.executionChange >= 0 ? '+' : ''}{trends.executionChange.toFixed(1)}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {trends.successRateChange >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className="text-sm">
                    Success Rate: {trends.successRateChange >= 0 ? '+' : ''}{trends.successRateChange.toFixed(1)}%
                  </span>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trends.recentActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="averageTime"
                    stroke="#8884d8"
                    name="Avg Execution Time (ms)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Optimization Center
              </CardTitle>
              <CardDescription>
                AI-powered recommendations to improve workflow performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  Get personalized optimization recommendations for your workflows
                </p>
                <Button variant="outline">
                  Generate Optimization Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}