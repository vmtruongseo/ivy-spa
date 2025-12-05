/**
 * Manual type definitions for AuditLog collection
 * 
 * This file provides type definitions for the AuditLog collection
 * since Payload's automatic type generation fails due to CSS imports
 * in the react-image-crop dependency.
 * 
 * TODO: Remove this file once Payload type generation is fixed
 * 
 * Created: December 5, 2025
 */

import { User } from '@/payload-types'

/**
 * AuditLog Collection - Comprehensive audit trail for system operations
 */
export interface AuditLog {
  id: string
  
  // Core Fields
  timestamp: string // ISO 8601 timestamp
  action: string // Action type (ai_chat_query, ai_function_call, user_login, etc.)
  module: 'ai_assistant' | 'service_ops' | 'sales' | 'crm' | 'auth' | 'settings' | 'analytics'
  status: 'success' | 'warning' | 'error' | 'denied'
  
  // User Context
  user?: string | User
  userEmail?: string // Cached for deleted users
  userRole?: string | unknown // Can be Role object or string
  ipAddress?: string
  userAgent?: string
  location?: string // Location ID or name
  
  // Resource Context
  resourceType?: string // 'booking', 'order', 'user', 'service', etc.
  resourceId?: string
  
  // AI-Specific Fields
  aiQuery?: string
  aiResponse?: string
  aiProvider?: string // Provider identifier
  aiFunctionCalled?: string
  aiFunctionArgs?: string | Record<string, unknown> // JSON string or object
  aiTokensUsed?: number
  aiCost?: number // USD
  aiResponseTime?: number // milliseconds
  
  // Error Context
  errorMessage?: string
  errorStack?: string
  errorCode?: string
  
  // Change Tracking
  changes?: Record<string, unknown> // JSON object
  
  // Additional Context
  metadata?: Record<string, unknown> // JSON object
  tags?: Array<{ tag: string; id?: string }>
  
  // System Fields
  createdAt: string
  updatedAt: string
}

/**
 * Type for creating a new audit log entry
 * Omits system-generated fields
 */
export type AuditLogCreate = Omit<AuditLog, 'id' | 'createdAt' | 'updatedAt'>

/**
 * Partial type for updating audit log (though they should be immutable)
 */
export type AuditLogUpdate = Partial<AuditLogCreate>
