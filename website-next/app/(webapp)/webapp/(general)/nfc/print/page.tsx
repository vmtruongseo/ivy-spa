import React from 'react'
import { BulkPrintClient } from '@/modules/nfc/components/print/BulkPrintClient'
import { checkPermission } from '@/lib/permissions'
import { NFC_PERMISSIONS } from '@/modules/nfc/permissions'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function BulkPrintPage() {
  const session = await auth()
  const currentUser = session?.user as any

  if (!checkPermission(currentUser, NFC_PERMISSIONS.CARDS_WRITE)) {
    redirect('/webapp/nfc/cards')
  }

  return <BulkPrintClient />
}
