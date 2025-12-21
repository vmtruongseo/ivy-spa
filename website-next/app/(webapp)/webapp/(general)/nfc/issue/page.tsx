import React from 'react'
import { IssueCardClient } from '@/modules/nfc/components/issuance/IssueCardClient'
import { checkPermission } from '@/lib/permissions'
import { NFC_PERMISSIONS } from '@/modules/nfc/permissions'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function IssueCardPage() {
  const session = await auth()
  const currentUser = session?.user as any

  if (!checkPermission(currentUser, NFC_PERMISSIONS.CARDS_WRITE)) {
    redirect('/webapp/nfc/cards')
  }

  return <IssueCardClient />
}
