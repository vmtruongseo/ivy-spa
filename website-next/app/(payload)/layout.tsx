import configPromise from '@payload-config'
import { RootLayout, handleServerFunctions } from '@payloadcms/next/layouts'
import '@payloadcms/next/css'
import './custom.scss'
import React from 'react'
import PushNotificationManager from '@/components/PushNotificationManager'
import { PushNotificationProvider } from '@/contexts/PushNotificationContext'

import { importMap } from './admin/importMap'

type Args = {
  children: React.ReactNode
}

async function serverFunction(args: any) {
  'use server'
  return handleServerFunctions({
    ...args,
    config: configPromise,
  })
}

const Layout = ({ children }: Args) => (
  <RootLayout config={configPromise} importMap={importMap} serverFunction={serverFunction}>
    {children}
    <PushNotificationProvider>
      <PushNotificationManager />
    </PushNotificationProvider>
  </RootLayout>
)

export default Layout
