"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check, X, DollarSign } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface ExpenseRequest {
  id: string
  requester: string
  amount: number
  reason: string
  date: string
}

interface ExpenseApprovalProps {
  requests: ExpenseRequest[]
}

export default function ExpenseApproval({ requests }: ExpenseApprovalProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">
          Expense Approvals
        </CardTitle>
        <DollarSign className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="space-y-4 mt-4">
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground">No pending approvals.</p>
          ) : (
            requests.map((request) => (
              <div key={request.id} className="flex flex-col space-y-2 border-b pb-3 last:border-0 last:pb-0">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-sm font-medium">{request.reason}</p>
                        <p className="text-xs text-muted-foreground">
                            by {request.requester} • {request.date}
                        </p>
                    </div>
                    <p className="text-sm font-bold">{formatCurrency(request.amount)}</p>
                </div>
                <div className="flex gap-2 justify-end">
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-50">
                        <X className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-green-500 hover:text-green-600 hover:bg-green-50">
                        <Check className="h-4 w-4" />
                    </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
