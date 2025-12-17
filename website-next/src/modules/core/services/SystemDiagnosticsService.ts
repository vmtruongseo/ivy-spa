import { getPayloadClient } from '@/lib/payload';
import { DiagnosticCheckResult, DiagnosticReport, SystemMetrics } from '../types/diagnostics';

export class SystemDiagnosticsService {
  private static async getPayload() {
    return await getPayloadClient();
  }

  static async runFullDiagnostics(categories?: string[]): Promise<DiagnosticReport> {
    const checks: DiagnosticCheckResult[] = [];
    const shouldRun = (cat: string) => !categories || categories.includes(cat) || categories.includes('all');
    
    // 1. Database Connection & Latency
    if (shouldRun('database')) checks.push(await this.checkDatabase());

    // 2. Global Settings
    if (shouldRun('configuration')) {
        checks.push(await this.checkFinanceSettings());
        checks.push(await this.checkGeneralSettings());
        checks.push(await this.checkCommissionSettings());
        checks.push(await this.checkTipSettings());
        checks.push(await this.checkSupportSettings());
    }
    
    // 3. Notification Templates
    if (shouldRun('notifications')) checks.push(...await this.checkNotificationTemplates());

    // 4. Instructions
    if (shouldRun('content')) checks.push(...await this.checkInstructions());

    // 5. Environment Variables
    if (shouldRun('system')) checks.push(...this.checkEnvironmentVariables());

    // 6. Job Queue Health
    if (shouldRun('system')) checks.push(...await this.checkJobQueueHealth());

    // 7. Error Logs
    if (shouldRun('notifications')) checks.push(...await this.checkRecentErrorLogs());

    // 8. Security Checks
    if (shouldRun('security')) {
        checks.push(await this.checkAdminUsers());
        checks.push(this.checkSecretStrength());
    }

    // 9. Storage Checks
    if (shouldRun('system')) checks.push(await this.checkStorageAccess());

    // 10. Integrations
    if (shouldRun('integrations')) checks.push(...this.checkIntegrations());

    // 11. Business Logic Health
    if (shouldRun('content')) checks.push(...await this.checkBusinessLogic());

    // 12. Audit & Dry-Run (New)
    if (shouldRun('audit')) {
        checks.push(await this.checkDryRunCustomers());
        checks.push(await this.checkDryRunServices());
        checks.push(await this.checkPublicUserAccess());
    }

    // Collect Metrics (Always run if 'metrics' or 'all' is requested, or if no categories specified)
    let metrics: SystemMetrics | undefined;
    if (!categories || categories.includes('metrics') || categories.includes('all')) {
        metrics = await this.collectSystemMetrics();
    }

    // Calculate Summary
    const failed = checks.filter(c => c.status === 'fail').length;
    const warnings = checks.filter(c => c.status === 'warning').length;
    const passed = checks.filter(c => c.status === 'pass').length;

    let status: DiagnosticReport['status'] = 'healthy';
    if (failed > 0) status = 'critical';
    else if (warnings > 0) status = 'warning';

    return {
      status,
      timestamp: new Date().toISOString(),
      checks,
      metrics,
      summary: {
        total: checks.length,
        passed,
        failed,
        warnings
      },
      systemInfo: {
        nodeVersion: process.version,
        memoryUsage: process.memoryUsage(),
        uptime: process.uptime()
      }
    };
  }

  private static async collectSystemMetrics(): Promise<SystemMetrics> {
      const payload = await this.getPayload();
      const collections = [
          'users', 'services', 'products', 'orders', 'bookings', 'customers', 
          'media', 'staff', 'locations', 'categories', 'blog-categories',
          'coupons', 'campaigns', 'promotions'
      ];

      const metrics: SystemMetrics = {
          collections: {},
          modules: {
              'Core': 0,
              'Service Ops': 0,
              'Sales': 0,
              'CRM': 0,
              'Marketing': 0
          }
      };

      for (const slug of collections) {
          try {
              // @ts-ignore
              const result = await payload.count({ collection: slug });
              metrics.collections[slug] = result.totalDocs;
          } catch (e) {
              metrics.collections[slug] = -1; // Error
          }
      }

      // Aggregate Module Metrics
      metrics.modules['Core'] = (metrics.collections['users'] || 0) + (metrics.collections['locations'] || 0) + (metrics.collections['media'] || 0);
      metrics.modules['Service Ops'] = (metrics.collections['services'] || 0) + (metrics.collections['bookings'] || 0) + (metrics.collections['staff'] || 0) + (metrics.collections['categories'] || 0);
      metrics.modules['Sales'] = (metrics.collections['products'] || 0) + (metrics.collections['orders'] || 0);
      metrics.modules['CRM'] = (metrics.collections['customers'] || 0);
      metrics.modules['Marketing'] = (metrics.collections['coupons'] || 0) + (metrics.collections['campaigns'] || 0) + (metrics.collections['promotions'] || 0);

      return metrics;
  }

  private static async checkDatabase(): Promise<DiagnosticCheckResult> {
    const start = Date.now();
    try {
      const payload = await this.getPayload();
      // Simple ping by counting users or just checking connection
      // We'll try to find one user
      await payload.find({ collection: 'users', limit: 1 });
      const latency = Date.now() - start;
      
      return {
        category: 'database',
        name: 'Database Connection',
        status: latency > 200 ? 'warning' : 'pass',
        message: latency > 200 ? `High latency: ${latency}ms` : 'Successfully connected to the database.',
        latencyMs: latency
      };
    } catch (error: any) {
      return {
        category: 'database',
        name: 'Database Connection',
        status: 'fail',
        message: 'Failed to connect to database.',
        details: error.message,
        latencyMs: Date.now() - start
      };
    }
  }

  private static async checkFinanceSettings(): Promise<DiagnosticCheckResult> {
    try {
      const payload = await this.getPayload();
      const finance = await payload.findGlobal({ slug: 'finance-settings' });
      
      if (!finance) {
        return {
          category: 'configuration',
          name: 'Finance Settings',
          status: 'fail',
          message: 'Finance settings global not found.'
        };
      }

      if (!finance.currency?.code) {
        return {
          category: 'configuration',
          name: 'Finance Settings',
          status: 'warning',
          message: 'Currency code is not configured.',
          details: finance
        };
      }

      return {
        category: 'configuration',
        name: 'Finance Settings',
        status: 'pass',
        message: `Configured for ${finance.currency.code}`
      };
    } catch (error: any) {
      return {
        category: 'configuration',
        name: 'Finance Settings',
        status: 'fail',
        message: 'Error retrieving finance settings.',
        details: error.message
      };
    }
  }

  private static async checkGeneralSettings(): Promise<DiagnosticCheckResult> {
    try {
      const payload = await this.getPayload();
      const settings = await payload.findGlobal({ slug: 'general-settings' });
      
      if (!settings) {
        return {
          category: 'configuration',
          name: 'General Settings',
          status: 'fail',
          message: 'General settings global not found.'
        };
      }

      if (!settings.siteName) {
        return {
          category: 'configuration',
          name: 'General Settings',
          status: 'warning',
          message: 'Site Name is not configured.',
          details: settings
        };
      }

      return {
        category: 'configuration',
        name: 'General Settings',
        status: 'pass',
        message: `Site Name: ${settings.siteName}`
      };
    } catch (error: any) {
      return {
        category: 'configuration',
        name: 'General Settings',
        status: 'fail',
        message: 'Error retrieving general settings.',
        details: error.message
      };
    }
  }

  private static async checkCommissionSettings(): Promise<DiagnosticCheckResult> {
    try {
      const payload = await this.getPayload();
      const settings = await payload.findGlobal({ slug: 'commission-settings' });
      
      if (!settings) {
        return {
          category: 'configuration',
          name: 'Commission Settings',
          status: 'warning',
          message: 'Commission settings not configured. Using defaults?'
        };
      }
      return {
        category: 'configuration',
        name: 'Commission Settings',
        status: 'pass',
        message: `Default Service Rate: ${settings.defaultServiceRate}%`
      };
    } catch (error: any) {
      return {
        category: 'configuration',
        name: 'Commission Settings',
        status: 'fail',
        message: 'Error retrieving commission settings.',
        details: error.message
      };
    }
  }

  private static async checkTipSettings(): Promise<DiagnosticCheckResult> {
    try {
      const payload = await this.getPayload();
      const settings = await payload.findGlobal({ slug: 'tip-settings' });
      
      if (!settings) {
        return {
          category: 'configuration',
          name: 'Tip Settings',
          status: 'warning',
          message: 'Tip settings not configured.'
        };
      }
      return {
        category: 'configuration',
        name: 'Tip Settings',
        status: 'pass',
        message: `Tip Basis: ${settings.calculation?.basis || 'Not set'}`
      };
    } catch (error: any) {
      return {
        category: 'configuration',
        name: 'Tip Settings',
        status: 'fail',
        message: 'Error retrieving tip settings.',
        details: error.message
      };
    }
  }

  private static async checkSupportSettings(): Promise<DiagnosticCheckResult> {
    try {
      const payload = await this.getPayload();
      const settings = await payload.findGlobal({ slug: 'support-settings' });
      
      if (!settings) {
        return {
          category: 'configuration',
          name: 'Support Settings',
          status: 'warning',
          message: 'Support settings not configured.'
        };
      }
      return {
        category: 'configuration',
        name: 'Support Settings',
        status: 'pass',
        message: `Routing Mode: ${settings.routingMode}`
      };
    } catch (error: any) {
      return {
        category: 'configuration',
        name: 'Support Settings',
        status: 'fail',
        message: 'Error retrieving support settings.',
        details: error.message
      };
    }
  }

  private static async checkNotificationTemplates(): Promise<DiagnosticCheckResult[]> {
    const results: DiagnosticCheckResult[] = [];
    const requiredTriggers = [
      'booking-confirmation',
      'booking-reminder-24h',
      'booking-cancelled'
    ];

    try {
      const payload = await this.getPayload();
      const templates = await payload.find({
        collection: 'notification-templates',
        limit: 100,
      });

      const existingTriggers = templates.docs.map((t: any) => t.triggerEvent);

      for (const trigger of requiredTriggers) {
        if (existingTriggers.includes(trigger)) {
          results.push({
            category: 'notifications',
            name: `Template: ${trigger}`,
            status: 'pass',
            message: `Template for ${trigger} exists.`
          });
        } else {
          results.push({
            category: 'notifications',
            name: `Template: ${trigger}`,
            status: 'fail',
            message: `Missing required notification template for trigger: ${trigger}`
          });
        }
      }
    } catch (error: any) {
      results.push({
        category: 'notifications',
        name: 'Template Check',
        status: 'fail',
        message: 'Failed to check notification templates',
        details: error.message
      });
    }

    return results;
  }

  private static async checkInstructions(): Promise<DiagnosticCheckResult[]> {
    const results: DiagnosticCheckResult[] = [];
    try {
      const payload = await this.getPayload();
      
      // Check if we have any instructions
      const instructions = await payload.find({
        collection: 'instructions',
        limit: 1
      });

      if (instructions.totalDocs === 0) {
        results.push({
          category: 'content',
          name: 'Instructions Content',
          status: 'warning',
          message: 'No instructions found in the system. Users may not see guides.'
        });
      } else {
        results.push({
          category: 'content',
          name: 'Instructions Content',
          status: 'pass',
          message: `Found ${instructions.totalDocs} instructions.`
        });
      }

      // Check for unmapped instructions (optional logic)
    } catch (error: any) {
      results.push({
        category: 'content',
        name: 'Instructions Check',
        status: 'fail',
        message: 'Failed to check instructions',
        details: error.message
      });
    }
    return results;
  }

  private static checkEnvironmentVariables(): DiagnosticCheckResult[] {
    const results: DiagnosticCheckResult[] = [];
    const requiredVars = [
      'MONGODB_URI',
      'PAYLOAD_SECRET',
      'NEXT_PUBLIC_SERVER_URL'
    ];

    for (const v of requiredVars) {
      if (process.env[v]) {
        results.push({
          category: 'system',
          name: `Env: ${v}`,
          status: 'pass',
          message: 'Variable is set.'
        });
      } else {
        results.push({
          category: 'system',
          name: `Env: ${v}`,
          status: 'fail',
          message: `Missing environment variable: ${v}`
        });
      }
    }
    return results;
  }

  private static async checkJobQueueHealth(): Promise<DiagnosticCheckResult[]> {
    const results: DiagnosticCheckResult[] = [];
    try {
      const payload = await this.getPayload();
      // Check for failed jobs in payload-jobs collection if it exists
      // Note: Collection name might vary based on config, assuming 'payload-jobs'
      try {
        const failedJobs = await payload.find({
          collection: 'payload-jobs',
          where: {
            // @ts-ignore
            'taskStatus': { equals: 'failed' }
          },
          limit: 5
        });

        if (failedJobs.totalDocs > 0) {
          results.push({
            category: 'system',
            name: 'Job Queue',
            status: 'warning',
            message: `Found ${failedJobs.totalDocs} failed jobs.`,
            details: failedJobs.docs.map((j: any) => ({ id: j.id, task: j.taskSlug, error: j.error }))
          });
        } else {
          results.push({
            category: 'system',
            name: 'Job Queue',
            status: 'pass',
            message: 'No failed jobs found in queue.'
          });
        }
      } catch (e) {
        // Collection might not exist if jobs not enabled
        results.push({
          category: 'system',
          name: 'Job Queue',
          status: 'warning',
          message: 'Could not check job queue (collection might not exist or be named differently).'
        });
      }
    } catch (error: any) {
      results.push({
        category: 'system',
        name: 'Job Queue Check',
        status: 'fail',
        message: 'Error checking job queue.',
        details: error.message
      });
    }
    return results;
  }

  private static async checkRecentErrorLogs(): Promise<DiagnosticCheckResult[]> {
    const results: DiagnosticCheckResult[] = [];
    try {
      const payload = await this.getPayload();
      
      // Check Campaign Logs for failures
      const failedCampaigns = await payload.find({
        collection: 'campaign-logs',
        where: {
          status: { equals: 'failed' }
        },
        limit: 5,
        sort: '-createdAt'
      });

      if (failedCampaigns.totalDocs > 0) {
        results.push({
          category: 'notifications',
          name: 'Campaign Logs',
          status: 'warning',
          message: `Found ${failedCampaigns.totalDocs} failed campaign logs in last check.`,
          details: failedCampaigns.docs.map((l: any) => ({ id: l.id, campaign: l.campaign, error: l.error }))
        });
      } else {
        results.push({
          category: 'notifications',
          name: 'Campaign Logs',
          status: 'pass',
          message: 'No recent failed campaign logs.'
        });
      }

    } catch (error: any) {
      results.push({
        category: 'system',
        name: 'Error Log Check',
        status: 'fail',
        message: 'Error checking system logs.',
        details: error.message
      });
    }
    return results;
  }

  private static async checkAdminUsers(): Promise<DiagnosticCheckResult> {
    try {
      const payload = await this.getPayload();
      const admins = await payload.find({
        collection: 'users',
        where: {
          roles: { contains: 'admin' }
        },
        limit: 1
      });

      if (admins.totalDocs === 0) {
        return {
          category: 'security',
          name: 'Admin Access',
          status: 'fail',
          message: 'No users with "admin" role found. System may be inaccessible.'
        };
      }

      return {
        category: 'security',
        name: 'Admin Access',
        status: 'pass',
        message: `Found ${admins.totalDocs} admin user(s).`
      };
    } catch (error: any) {
      return {
        category: 'security',
        name: 'Admin Access',
        status: 'fail',
        message: 'Error checking admin users.',
        details: error.message
      };
    }
  }

  private static checkSecretStrength(): DiagnosticCheckResult {
    const secret = process.env.PAYLOAD_SECRET || '';
    if (secret.length < 32) {
      return {
        category: 'security',
        name: 'Secret Strength',
        status: 'warning',
        message: 'PAYLOAD_SECRET is too short (< 32 chars). Vulnerable to brute force.'
      };
    }
    return {
      category: 'security',
      name: 'Secret Strength',
      status: 'pass',
      message: 'PAYLOAD_SECRET length is sufficient.'
    };
  }

  private static async checkStorageAccess(): Promise<DiagnosticCheckResult> {
    try {
      const payload = await this.getPayload();
      // Try to list one media item
      const media = await payload.find({
        collection: 'media',
        limit: 1
      });

      if (media.totalDocs > 0) {
        // In a real scenario, we might try to fetch the file URL
        // For now, just listing proves DB access to media collection
        return {
          category: 'system',
          name: 'Storage Access',
          status: 'pass',
          message: `Media collection accessible. Found ${media.totalDocs} items.`
        };
      }
      
      return {
        category: 'system',
        name: 'Storage Access',
        status: 'pass',
        message: 'Media collection accessible (empty).'
      };
    } catch (error: any) {
      return {
        category: 'system',
        name: 'Storage Access',
        status: 'fail',
        message: 'Failed to access media collection.',
        details: error.message
      };
    }
  }

  private static checkIntegrations(): DiagnosticCheckResult[] {
    const results: DiagnosticCheckResult[] = [];
    
    // Email (Resend)
    if (process.env.RESEND_API_KEY) {
       results.push({ category: 'integrations', name: 'Email Service (Resend)', status: 'pass', message: 'API Key configured.' });
    } else {
       results.push({ category: 'integrations', name: 'Email Service (Resend)', status: 'warning', message: 'RESEND_API_KEY missing. Emails may fail.' });
    }

    // Payment (Stripe)
    if (process.env.STRIPE_SECRET_KEY) {
       results.push({ category: 'integrations', name: 'Payment Gateway (Stripe)', status: 'pass', message: 'API Key configured.' });
    } else {
       results.push({ category: 'integrations', name: 'Payment Gateway (Stripe)', status: 'warning', message: 'STRIPE_SECRET_KEY missing. Payments may fail.' });
    }

    return results;
  }

  private static async checkBusinessLogic(): Promise<DiagnosticCheckResult[]> {
     const results: DiagnosticCheckResult[] = [];
     try {
        const payload = await this.getPayload();

        // Active Services
        // Note: _status is an internal field, we should check if it's queryable or just check total docs
        // If draft/publish is enabled, we can query it. If not, we just check total docs.
        const services = await payload.find({ collection: 'services', limit: 1 });
        if (services.totalDocs === 0) {
            results.push({ category: 'content', name: 'Active Services', status: 'warning', message: 'No services found. Booking will not work.' });
        } else {
            results.push({ category: 'content', name: 'Active Services', status: 'pass', message: `Found ${services.totalDocs} services.` });
        }

        // Active Staff
        const staff = await payload.find({ collection: 'staff', limit: 1 });
        if (staff.totalDocs === 0) {
            results.push({ category: 'content', name: 'Active Staff', status: 'warning', message: 'No staff found. Rostering will not work.' });
        } else {
            results.push({ category: 'content', name: 'Active Staff', status: 'pass', message: `Found ${staff.totalDocs} staff members.` });
        }
     } catch (error: any) {
        results.push({ category: 'content', name: 'Business Logic Check', status: 'fail', message: 'Failed to check business logic.', details: error.message });
     }

     return results;
  }

  // --- NEW AUDIT METHODS ---

  private static async checkPublicUserAccess(): Promise<DiagnosticCheckResult> {
      try {
          const payload = await this.getPayload();
          // Attempt to find users without overriding access (simulating public request)
          // Note: In Local API, we need to explicitly set user to null to simulate public
          const result = await payload.find({
              collection: 'users',
              limit: 1,
              overrideAccess: false,
              user: undefined, // Simulate unauthenticated
          });

          if (result.totalDocs > 0) {
              return { category: 'security', name: 'Public User Access', status: 'fail', message: 'Users collection is publicly readable! Fix Access Control immediately.' };
          }
          return { category: 'security', name: 'Public User Access', status: 'pass', message: 'Users collection is secure (not publicly readable).' };
      } catch (error: any) {
          // If it throws Forbidden, that's good!
          if (error.status === 403 || error.message?.includes('Forbidden')) {
               return { category: 'security', name: 'Public User Access', status: 'pass', message: 'Users collection is secure (Access Denied).' };
          }
          return { category: 'security', name: 'Public User Access', status: 'warning', message: 'Could not verify public access.', details: error.message };
      }
  }

  private static async checkDryRunCustomers(): Promise<DiagnosticCheckResult> {
      const TEST_PHONE = '0000000000-TEST-DIAGNOSTIC';
      try {
          const payload = await this.getPayload();
          
          // 1. Cleanup previous runs
          await payload.delete({ collection: 'customers', where: { phone: { equals: TEST_PHONE } } });

          // 2. Create
          const start = Date.now();
          const customer = await payload.create({
              collection: 'customers',
              data: {
                  fullName: 'Test Diagnostic Customer',
                  phone: TEST_PHONE,
                  email: 'test-diagnostic@example.com'
              }
          });

          // 3. Verify
          if (!customer || !customer.id) throw new Error('Create failed');

          // 4. Delete
          await payload.delete({ collection: 'customers', id: customer.id });
          const duration = Date.now() - start;

          return { category: 'audit', name: 'Dry-Run: Customers', status: 'pass', message: 'CRUD verification successful.', latencyMs: duration };
      } catch (error: any) {
          return { category: 'audit', name: 'Dry-Run: Customers', status: 'fail', message: 'CRUD verification failed.', details: error.message };
      }
  }

  private static async checkDryRunServices(): Promise<DiagnosticCheckResult> {
      const TEST_SLUG = 'test-diagnostic-service';
      try {
          const payload = await this.getPayload();

          // 1. Cleanup
          await payload.delete({ collection: 'services', where: { slug: { equals: TEST_SLUG } } });

          // 2. Create
          const start = Date.now();
          const service = await payload.create({
              collection: 'services',
              data: {
                  name: 'Test Diagnostic Service',
                  slug: TEST_SLUG,
                  classification: 'wellness',
                  // @ts-ignore
                  price: 1000,
                  duration: 30
              }
          });

          // 3. Verify
          if (!service || !service.id) throw new Error('Create failed');

          // 4. Delete
          await payload.delete({ collection: 'services', id: service.id });
          const duration = Date.now() - start;

          return { category: 'audit', name: 'Dry-Run: Services', status: 'pass', message: 'CRUD verification successful.', latencyMs: duration };
      } catch (error: any) {
          return { category: 'audit', name: 'Dry-Run: Services', status: 'fail', message: 'CRUD verification failed.', details: error.message };
      }
  }
}
