'use server'

import { auth } from "@/auth"
import { cookies } from "next/headers"

export async function syncPayloadSession() {
  try {
    const session = await auth()
    console.log('[AuthSync] Session found:', !!session)
    
    // @ts-ignore
    if (session?.user?.payloadToken) {
      // @ts-ignore
      const token = session.user.payloadToken as string
      console.log('[AuthSync] Payload token found, length:', token.length)
      
      const cookieStore = await cookies()
      const isProduction = process.env.NODE_ENV === 'production'
      
      // Use 'ivy-spa-token' to match cookiePrefix: 'ivy-spa' in payload.config.ts
      // This also avoids conflicts with stuck 'payload-token' cookies from other sessions
      cookieStore.set('ivy-spa-token', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      })
      
      console.log('[AuthSync] Cookie set: ivy-spa-token', { secure: isProduction })
      return { success: true }
    }
    
    console.log('[AuthSync] No payload token in session')
    return { success: false, error: "No payload token found in session" }
  } catch (error) {
    console.error('[AuthSync] Error:', error)
    return { success: false, error: String(error) }
  }
}
