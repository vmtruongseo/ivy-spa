import { auth } from "@/auth"
import { getPayloadClient } from "@/lib/payload"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Wifi } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { CardActions } from "@/modules/nfc/components/customer/CardActions"

export default async function MyCardsPage() {
  const session = await auth()
  if (!session?.user?.email) redirect("/login")

  const payload = await getPayloadClient()
  
  // 1. Find Customer
  const customers = await payload.find({
    collection: 'customers',
    where: {
      email: { equals: session.user.email }
    }
  })

  if (customers.totalDocs === 0) {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-playfair font-bold text-ivy-text">My Membership Cards</h1>
                <p className="text-gray-500">Manage your physical NFC cards and balance.</p>
            </div>
            <Card>
                <CardContent className="py-8 text-center text-gray-500">
                    No customer profile found linked to this account.
                </CardContent>
            </Card>
        </div>
    )
  }

  const customer = customers.docs[0]

  // 2. Find Cards
  const cards = await payload.find({
    collection: 'nfc-cards',
    where: {
      'customer.value': { equals: customer.id }
    }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-playfair font-bold text-ivy-text">My Membership Cards</h1>
        <p className="text-gray-500">Manage your physical NFC cards and balance.</p>
      </div>

      {cards.totalDocs === 0 ? (
        <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <CreditCard className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">No Cards Linked</h3>
                <p className="text-gray-500 max-w-sm mt-2">
                    You don't have any membership cards linked to your account yet. 
                    Ask our staff at the reception to issue one for you.
                </p>
            </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
            {cards.docs.map((card: any) => (
                <Card key={card.id} className="overflow-hidden border-ivy-primary/20">
                    <div className="h-2 bg-ivy-primary" />
                    <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="flex items-center gap-2">
                                    <Wifi className="w-5 h-5 text-ivy-primary" />
                                    IVY Member Card
                                </CardTitle>
                                <CardDescription>ID: {card.cardNumber || '****'}</CardDescription>
                            </div>
                            <Badge variant={card.status === 'active' ? 'default' : 'destructive'}>
                                {card.status}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500">Current Balance</p>
                                <p className="text-3xl font-bold text-ivy-primary font-montserrat">
                                    {formatCurrency(card.balance || 0, 'VND')}
                                </p>
                            </div>
                            <div className="text-xs text-gray-400">
                                Last used: {card.lastUsedAt ? new Date(card.lastUsedAt).toLocaleDateString() : 'Never'}
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="bg-gray-50/50 pt-4">
                        <CardActions cardId={card.id} status={card.status} customerId={customer.id} />
                    </CardFooter>
                </Card>
            ))}
        </div>
      )}
    </div>
  )
}
