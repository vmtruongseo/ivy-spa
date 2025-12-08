"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, FileText } from "lucide-react"

interface InventoryItemActionsProps {
  stockId: string;
}

export default function InventoryItemActions({ stockId }: InventoryItemActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => window.open(`/admin/collections/stock-levels/${stockId}`, '_blank')} className="cursor-pointer">
          <FileText className="mr-2 h-4 w-4" />
          Full Edit (CMS)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
