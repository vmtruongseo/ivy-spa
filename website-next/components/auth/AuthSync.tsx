'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { syncPayloadSession } from '@/actions/auth-sync'

export function AuthSync() {
  const { data: session, status } = useSession()

  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      console.log('[AuthSync] Triggering sync...')
      syncPayloadSession()
        .then((result) => {
          console.log('[AuthSync] Result:', result)
        })
        .catch((err) => {
          console.error('[AuthSync] Failed:', err)
        })
    }
  }, [session, status])

  return null
}
