/**
 * AuditLogService - Service for creating audit log entries
 * 
 * Usage:
 * ```typescript
 * import { AuditLogService } from '@/modules/support/services/AuditLogService'
 * 
 * await AuditLogService.logAIQuery({
 *   user: req.user,
 *   query: userMessage,
 *   response: aiResponse,
 *   provider: 'openai_gpt4',
 *   tokensUsed: 150,
 *   cost: 0.003,
 *   responseTime: 1200,
 * })
 * ```
 * 
 * Created: December 4, 2025
 */

import { getPayloadClient } from '@/lib/payload'
import type { User } from '@/payload-types'
import type { AuditLogCreate } from '@/types/audit-log'

// ===== Type Definitions =====
interface BaseLogParams {
  user?: User | string
  ipAddress?: string
  userAgent?: string
  location?: string
  metadata?: Record<string, any>
  tags?: string[]
}

interface AIQueryLogParams extends BaseLogParams {
  query: string
  response: string
  provider: 'openai_gpt4' | 'openai_o1' | 'deepseek_v3' | 'qwen' | 'kimi' | 'local'
  tokensUsed: number
  cost: number
  responseTime: number
  status?: 'success' | 'warning' | 'error'
  errorMessage?: string
}

interface AIFunctionCallLogParams extends BaseLogParams {
  functionName: string
  functionArgs: Record<string, any>
  result?: any
  provider: string
  tokensUsed?: number
  cost?: number
  responseTime: number
  status?: 'success' | 'error'
  errorMessage?: string
}

interface UserActionLogParams extends BaseLogParams {
  action: 'user_login' | 'user_logout' | 'user_create' | 'user_update' | 'user_delete'
  targetUser?: User | string
  changes?: Record<string, any>
  status?: 'success' | 'denied' | 'error'
  errorMessage?: string
}

interface DataActionLogParams extends BaseLogParams {
  action: 'booking_create' | 'booking_update' | 'booking_cancel' | 'order_create' | 'payment_process'
  resourceType: string
  resourceId: string
  changes?: Record<string, any>
  status?: 'success' | 'error'
  errorMessage?: string
}

interface SystemActionLogParams extends BaseLogParams {
  action: 'settings_update' | 'api_error' | 'security_alert' | 'data_export'
  resourceType?: string
  resourceId?: string
  errorMessage?: string
  errorStack?: string
  errorCode?: string
  status?: 'success' | 'warning' | 'error'
}

// ===== Service Class =====
export class AuditLogService {
  /**
   * Log AI chat query
   */
  static async logAIQuery(params: AIQueryLogParams): Promise<void> {
    try {
      const payload = await getPayloadClient()

      const logData: Partial<AuditLogCreate> = {
        timestamp: new Date().toISOString(),
        action: 'ai_chat_query',
        module: 'ai_assistant',
        status: params.status || 'success',
        user: typeof params.user === 'string' ? params.user : params.user?.id,
        userEmail: typeof params.user === 'object' ? params.user?.email : undefined,
        userRole: typeof params.user === 'object' && Array.isArray(params.user?.roles) && params.user.roles.length > 0
          ? params.user.roles[0]
          : undefined,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        aiQuery: params.query,
        aiResponse: params.response,
        aiProvider: params.provider,
        aiTokensUsed: params.tokensUsed,
        aiCost: params.cost,
        aiResponseTime: params.responseTime,
        errorMessage: params.errorMessage,
        location: params.location,
        metadata: params.metadata,
        tags: params.tags?.map(tag => ({ tag })),
      }

      await payload.create({
        collection: 'audit-logs',
        data: logData as any,
      })
    } catch (error) {
      // Silent fail - don't break the app if logging fails
      console.error('[AuditLog] Failed to log AI query:', error)
    }
  }

  /**
   * Log AI function call
   */
  static async logAIFunctionCall(params: AIFunctionCallLogParams): Promise<void> {
    try {
      const payload = await getPayloadClient()

      const logData: Partial<AuditLogCreate> = {
        timestamp: new Date().toISOString(),
        action: 'ai_function_call',
        module: 'ai_assistant',
        status: params.status || 'success',
        user: typeof params.user === 'string' ? params.user : params.user?.id,
        userEmail: typeof params.user === 'object' ? params.user?.email : undefined,
        userRole: typeof params.user === 'object' && Array.isArray(params.user?.roles) && params.user.roles.length > 0
          ? params.user.roles[0]
          : undefined,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        aiFunctionCalled: params.functionName,
        aiFunctionArgs: params.functionArgs,
        aiProvider: params.provider,
        aiTokensUsed: params.tokensUsed,
        aiCost: params.cost,
        aiResponseTime: params.responseTime,
        errorMessage: params.errorMessage,
        location: params.location,
        metadata: {
          ...params.metadata,
          result: params.result,
        },
        tags: params.tags?.map(tag => ({ tag })),
      }

      await payload.create({
        collection: 'audit-logs',
        data: logData as any,
      })
    } catch (error) {
      console.error('[AuditLog] Failed to log function call:', error)
    }
  }

  /**
   * Log user action (login, logout, create, update, delete)
   */
  static async logUserAction(params: UserActionLogParams): Promise<void> {
    try {
      const payload = await getPayloadClient()

      const logData: Partial<AuditLogCreate> = {
        timestamp: new Date().toISOString(),
        action: params.action,
        module: 'auth',
        status: params.status || 'success',
        user: typeof params.user === 'string' ? params.user : params.user?.id,
        userEmail: typeof params.user === 'object' ? params.user?.email : undefined,
        userRole: typeof params.user === 'object' && Array.isArray(params.user?.roles) && params.user.roles.length > 0
          ? params.user.roles[0]
          : undefined,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        resourceType: 'user',
        resourceId: typeof params.targetUser === 'string' ? params.targetUser : params.targetUser?.id,
        changes: params.changes,
        errorMessage: params.errorMessage,
        location: params.location,
        metadata: params.metadata,
        tags: params.tags?.map(tag => ({ tag })),
      }

      await payload.create({
        collection: 'audit-logs',
        data: logData as any,
      })
    } catch (error) {
      console.error('[AuditLog] Failed to log user action:', error)
    }
  }

  /**
   * Log data action (booking, order, payment)
   */
  static async logDataAction(params: DataActionLogParams): Promise<void> {
    try {
      const payload = await getPayloadClient()

      const logData: Partial<AuditLogCreate> = {
        timestamp: new Date().toISOString(),
        action: params.action,
        module: params.resourceType === 'booking' ? 'service_ops' : 'sales',
        status: params.status || 'success',
        user: typeof params.user === 'string' ? params.user : params.user?.id,
        userEmail: typeof params.user === 'object' ? params.user?.email : undefined,
        userRole: typeof params.user === 'object' && Array.isArray(params.user?.roles) && params.user.roles.length > 0
          ? params.user.roles[0]
          : undefined,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        changes: params.changes,
        errorMessage: params.errorMessage,
        location: params.location,
        metadata: params.metadata,
        tags: params.tags?.map(tag => ({ tag })),
      }

      await payload.create({
        collection: 'audit-logs',
        data: logData as any,
      })
    } catch (error) {
      console.error('[AuditLog] Failed to log data action:', error)
    }
  }

  /**
   * Log system action (errors, alerts, settings updates)
   */
  static async logSystemAction(params: SystemActionLogParams): Promise<void> {
    try {
      const payload = await getPayloadClient()

      const logData: Partial<AuditLogCreate> = {
        timestamp: new Date().toISOString(),
        action: params.action,
        module: 'settings',
        status: params.status || 'success',
        user: typeof params.user === 'string' ? params.user : params.user?.id,
        userEmail: typeof params.user === 'object' ? params.user?.email : undefined,
        userRole: typeof params.user === 'object' && Array.isArray(params.user?.roles) && params.user.roles.length > 0
          ? params.user.roles[0]
          : undefined,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        errorMessage: params.errorMessage,
        errorStack: params.errorStack,
        errorCode: params.errorCode,
        location: params.location,
        metadata: params.metadata,
        tags: params.tags?.map(tag => ({ tag })),
      }

      await payload.create({
        collection: 'audit-logs',
        data: logData as any,
      })
    } catch (error) {
      console.error('[AuditLog] Failed to log system action:', error)
    }
  }

  /**
   * Get recent audit logs (admin only)
   */
  static async getRecentLogs(limit: number = 50, filter?: {
    module?: string
    action?: string
    status?: string
    userId?: string
    startDate?: Date
    endDate?: Date
  }) {
    try {
      const payload = await getPayloadClient()

      const where: any = {}

      if (filter?.module) where.module = { equals: filter.module }
      if (filter?.action) where.action = { equals: filter.action }
      if (filter?.status) where.status = { equals: filter.status }
      if (filter?.userId) where.user = { equals: filter.userId }
      if (filter?.startDate || filter?.endDate) {
        where.timestamp = {}
        if (filter.startDate) where.timestamp.greater_than_equal = filter.startDate.toISOString()
        if (filter.endDate) where.timestamp.less_than_equal = filter.endDate.toISOString()
      }

      const result = await payload.find({
        collection: 'audit-logs',
        where: Object.keys(where).length > 0 ? where : undefined,
        limit,
        sort: '-timestamp',
      })

      return result
    } catch (error) {
      console.error('[AuditLog] Failed to fetch logs:', error)
      return { docs: [], totalDocs: 0 }
    }
  }

  /**
   * Get AI usage statistics
   */
  static async getAIUsageStats(startDate: Date, endDate: Date) {
    try {
      const payload = await getPayloadClient()

      const result = await payload.find({
        collection: 'audit-logs',
        where: {
          and: [
            { module: { equals: 'ai_assistant' } },
            { timestamp: { greater_than_equal: startDate.toISOString() } },
            { timestamp: { less_than_equal: endDate.toISOString() } },
          ],
        },
        limit: 10000, // Get all records
      })

      // Calculate statistics
      const stats = {
        totalQueries: result.docs.length,
        successfulQueries: result.docs.filter((log: any) => log.status === 'success').length,
        errorQueries: result.docs.filter((log: any) => log.status === 'error').length,
        totalTokens: result.docs.reduce((sum: number, log: any) => sum + (log.aiTokensUsed || 0), 0),
        totalCost: result.docs.reduce((sum: number, log: any) => sum + (log.aiCost || 0), 0),
        avgResponseTime: result.docs.length > 0
          ? result.docs.reduce((sum: number, log: any) => sum + (log.aiResponseTime || 0), 0) / result.docs.length
          : 0,
        byProvider: {} as Record<string, number>,
        byAction: {} as Record<string, number>,
      }

      // Count by provider
      result.docs.forEach((log: any) => {
        if (log.aiProvider) {
          stats.byProvider[log.aiProvider] = (stats.byProvider[log.aiProvider] || 0) + 1
        }
        if (log.action) {
          stats.byAction[log.action] = (stats.byAction[log.action] || 0) + 1
        }
      })

      return stats
    } catch (error) {
      console.error('[AuditLog] Failed to get AI stats:', error)
      return null
    }
  }

  /**
   * Delete old logs (for GDPR compliance)
   * @param daysToKeep - Number of days to keep logs (default: 90)
   */
  static async deleteOldLogs(daysToKeep: number = 90): Promise<number> {
    try {
      const payload = await getPayloadClient()
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep)

      const result = await payload.delete({
        collection: 'audit-logs',
        where: {
          timestamp: {
            less_than: cutoffDate.toISOString(),
          },
        },
      })

      console.log(`[AuditLog] Deleted ${result.docs.length} old logs (older than ${daysToKeep} days)`)
      return result.docs.length
    } catch (error) {
      console.error('[AuditLog] Failed to delete old logs:', error)
      return 0
    }
  }
}
