export interface DiagnosticCheckResult {
  category: 'configuration' | 'database' | 'notifications' | 'content' | 'integrations' | 'system' | 'security' | 'performance' | 'audit';
  name: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: any;
  latencyMs?: number;
}

export interface SystemMetrics {
  collections: Record<string, number>;
  modules: Record<string, number>;
}

export interface DiagnosticReport {
  status: 'healthy' | 'warning' | 'critical';
  timestamp: string;
  checks: DiagnosticCheckResult[];
  metrics?: SystemMetrics;
  summary: {
    total: number;
    passed: number;
    failed: number;
    warnings: number;
  };
  systemInfo?: {
    nodeVersion: string;
    memoryUsage: any;
    uptime: number;
  };
}
