"use client"

import { Button } from "@/components/ui/button"
import { 
  PlusCircle, 
  CalendarPlus, 
  UserPlus, 
  ShoppingCart, 
  CheckCircle, 
  List, 
  Calendar, 
  Users, 
  Package 
} from "lucide-react"
import Link from "next/link"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function QuickActions() {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 items-center">
      {/* Create Actions */}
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

      <div className="h-6 w-px bg-gray-200 mx-2" />

      {/* Quick Views */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="gap-2">
            <List className="h-4 w-4" />
            Quick View
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>View Lists</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <Link href="/webapp/bookings">
            <DropdownMenuItem>
              <Calendar className="mr-2 h-4 w-4" />
              <span>All Bookings</span>
            </DropdownMenuItem>
          </Link>
          <Link href="/webapp/finance">
            <DropdownMenuItem>
              <Package className="mr-2 h-4 w-4" />
              <span>All Orders</span>
            </DropdownMenuItem>
          </Link>
          <Link href="/webapp/customers">
            <DropdownMenuItem>
              <Users className="mr-2 h-4 w-4" />
              <span>All Customers</span>
            </DropdownMenuItem>
          </Link>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
