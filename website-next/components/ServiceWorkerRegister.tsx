'use client'
import { useEffect } from 'react'

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => console.log('Scope: ', registration.scope))
        .catch((err) => console.error('SW Registration Failed: ', err))
    }
  }, [])
  return null
}
