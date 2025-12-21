import React from 'react'
import { CardList } from '@/modules/nfc/components/admin/CardList'
import { getCards } from '@/modules/nfc/actions/cardActions'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { auth } from '@/auth'
import { getPayloadClient } from '@/lib/payload'
import { RequestCardButton } from '@/modules/nfc/components/customer/RequestCardButton'
import { checkPermission } from '@/lib/permissions'
import { NFC_PERMISSIONS } from '@/modules/nfc/permissions'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function CardsPage({ searchParams }: { searchParams: Promise<{ page?: string, query?: string }> }) {
  const resolvedSearchParams = await searchParams
  const page = Number(resolvedSearchParams.page) || 1
  const query = resolvedSearchParams.query || ''

  const session = await auth()
  const currentUser = session?.user as any

  if (!checkPermission(currentUser, NFC_PERMISSIONS.CARDS_READ)) {
    redirect('/webapp')
  }

  const canIssue = checkPermission(currentUser, NFC_PERMISSIONS.CARDS_WRITE)

  const payload = await getPayloadClient()

  let customerId = ''
  if (session?.user?.id) {
    const customers = await payload.find({
      collection: 'customers',
      where: {
        user: {
          equals: session.user.id
        }
      },
      limit: 1
    })
    if (customers.docs.length > 0) {
      customerId = customers.docs[0].id
    }
  }

  const data = await getCards({ page, query })

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Issued Cards</h1>
          <p className="text-muted-foreground">Manage all active and inactive NFC cards.</p>
        </div>
        <div className="flex gap-2">
          {customerId && <RequestCardButton customerId={customerId} />}
          {canIssue && (
            <Button asChild>
              <Link href="/webapp/nfc/issue">
                <Plus className="mr-2 h-4 w-4" />
                Issue New Card
              </Link>
            </Button>
          )}
        </div>
      </div>

      <CardList initialData={{ ...data, page: data.page || 1 }} />
    </div>
  )
}
