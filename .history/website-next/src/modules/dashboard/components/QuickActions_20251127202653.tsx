"use client"

import { Button } from "@/components/ui/button"
import { PlusCircle, CalendarPlus, UserPlus, ShoppingCart, CheckCircle } from "lucide-react"
import Link from "next/link"

export function QuickActions() {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      <Link href="/webapp/bookings/new">
        <Button className="gap-2 bg-ivy-primary hover:bg-ivy-primary/90 text-white">
          <CalendarPlus className="h-4 w-4" />
          New Booking
        </Button>
      </Link>
      <Link href="/webapp/pos">
        <Button variant="outline" className="gap-2">
          <ShoppingCart className="h-4 w-4" />
          New Order
        </Button>
      </Link>
      <Link href="/webapp/customers/new">
        <Button variant="outline" className="gap-2">
          <UserPlus className="h-4 w-4" />
          New Customer
        </Button>
      </Link>
      <Link href="/webapp/checkin/quick">
        <Button variant="outline" className="gap-2">
          <CheckCircle className="h-4 w-4" />
          Quick Check-in
        </Button>
      </Link>
    </div>
  )
}
