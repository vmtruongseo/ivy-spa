import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { SystemDiagnosticsService } from '../modules/core/services/SystemDiagnosticsService';

async function run() {
  console.log('Starting System Diagnostics...');
  
  try {
    const report = await SystemDiagnosticsService.runFullDiagnostics();
    
    console.log('\n--- DIAGNOSTIC REPORT ---');
    console.log(`Status: ${report.status.toUpperCase()}`);
    console.log(`Timestamp: ${report.timestamp}`);
    if (report.systemInfo) {
      console.log(`Node: ${report.systemInfo.nodeVersion}`);
      console.log(`Uptime: ${Math.floor(report.systemInfo.uptime)}s`);
      console.log(`Memory: ${Math.round(report.systemInfo.memoryUsage.heapUsed / 1024 / 1024)}MB / ${Math.round(report.systemInfo.memoryUsage.heapTotal / 1024 / 1024)}MB`);
    }
    console.log('-------------------------');

    if (report.metrics) {
        console.log('\n[ METRICS ]');
        console.log('Modules:');
        Object.entries(report.metrics.modules).forEach(([mod, count]) => {
            console.log(`  - ${mod}: ${count}`);
        });
        console.log('Collections:');
        Object.entries(report.metrics.collections).forEach(([col, count]) => {
            console.log(`  - ${col}: ${count}`);
        });
        console.log('-------------------------');
    }

    console.log('\n[ CHECKS ]');
    report.checks.forEach(check => {
      const icon = check.status === 'pass' ? '✅' : check.status === 'warning' ? '⚠️' : '❌';
      const latency = check.latencyMs ? ` (${check.latencyMs}ms)` : '';
      console.log(`${icon} [${check.category.toUpperCase()}] ${check.name}: ${check.message}${latency}`);
      if (check.status !== 'pass' && check.details) {
        console.log('   Details:', JSON.stringify(check.details, null, 2));
      }
    });

    console.log('\n[ SUMMARY ]');
    console.log(`Total: ${report.summary.total}`);
    console.log(`Passed: ${report.summary.passed}`);
    console.log(`Failed: ${report.summary.failed}`);
    console.log(`Warnings: ${report.summary.warnings}`);

    process.exit(0);
  } catch (error) {
    console.error('Failed to run diagnostics:', error);
    process.exit(1);
  }
}

run();
