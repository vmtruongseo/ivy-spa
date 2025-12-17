'use client'

import React, { useState } from 'react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Search, Filter, Plus } from 'lucide-react'
import { format } from 'date-fns'
import { AddPhysicalCardForm } from './AddPhysicalCardForm'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'

// Mock data type matching the Payload collection
export interface NFCCard {
    id: string
    uid: string
    type: 'member' | 'staff' | 'gift_card'
    status: 'active' | 'inactive' | 'locked' | 'lost'
    customer?: {
        id: string
        fullName?: string
        email: string
    } | string
    balance?: number
    lastUsedAt?: string
    createdAt: string
}

interface NFCInventoryListProps {
    initialData?: NFCCard[]
    selectable?: boolean
    selectedIds?: string[]
    onSelectionChange?: (ids: string[]) => void
}

export function NFCInventoryList({ 
    initialData = [], 
    selectable = false,
    selectedIds = [],
    onSelectionChange
}: NFCInventoryListProps) {
    const [cards, setCards] = useState<NFCCard[]>(initialData)
    const [searchQuery, setSearchQuery] = useState('')
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

    // Filter logic
    const filteredCards = cards.filter(card => 
        card.uid.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (typeof card.customer === 'object' && card.customer?.email.toLowerCase().includes(searchQuery.toLowerCase()))
    )

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            onSelectionChange?.(filteredCards.map(c => c.id))
        } else {
            onSelectionChange?.([])
        }
    }

    const handleSelectOne = (id: string, checked: boolean) => {
        if (checked) {
            onSelectionChange?.([...selectedIds, id])
        } else {
            onSelectionChange?.(selectedIds.filter(sid => sid !== id))
        }
    }

    const handleAddSuccess = () => {
        setIsAddDialogOpen(false)
        // In a real app, we would re-fetch data here
        // For now, we'll just log it
        console.log('Card added, refreshing list...')
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by UID or Email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-8 w-[300px]"
                        />
                    </div>
                    <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                    </Button>
                </div>
                
                {!selectable && (
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Card
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add Physical Card</DialogTitle>
                            <DialogDescription>
                                Add a new NFC card to the inventory.
                            </DialogDescription>
                        </DialogHeader>
                        <AddPhysicalCardForm onSuccess={handleAddSuccess} />
                    </DialogContent>
                </Dialog>
                )}
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            {selectable && (
                                <TableHead className="w-[50px]">
                                    <Checkbox 
                                        checked={filteredCards.length > 0 && selectedIds.length === filteredCards.length}
                                        onCheckedChange={handleSelectAll}
                                    />
                                </TableHead>
                            )}
                            <TableHead>UID</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Assigned To</TableHead>
                            <TableHead>Balance</TableHead>
                            <TableHead>Created At</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredCards.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={selectable ? 7 : 6} className="text-center py-8 text-muted-foreground">
                                    No cards found matching your criteria.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredCards.map((card) => (
                                <TableRow key={card.id}>
                                    {selectable && (
                                        <TableCell>
                                            <Checkbox 
                                                checked={selectedIds.includes(card.id)}
                                                onCheckedChange={(checked) => handleSelectOne(card.id, checked as boolean)}
                                            />
                                        </TableCell>
                                    )}
                                    <TableCell className="font-mono">{card.uid}</TableCell>
                                    <TableCell className="capitalize">{card.type.replace('_', ' ')}</TableCell>
                                    <TableCell>
                                        <Badge variant={
                                            card.status === 'active' ? 'default' :
                                            card.status === 'locked' ? 'secondary' : 'destructive'
                                        }>
                                            {card.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {card.customer ? (
                                            typeof card.customer === 'object' ? (
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{card.customer.fullName}</span>
                                                    <span className="text-xs text-muted-foreground">{card.customer.email}</span>
                                                </div>
                                            ) : 'Assigned'
                                        ) : (
                                            <span className="text-muted-foreground italic">Unassigned</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {card.balance ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(card.balance) : '-'}
                                    </TableCell>
                                    <TableCell>
                                        {format(new Date(card.createdAt), 'MMM d, yyyy')}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem>Edit Details</DropdownMenuItem>
                                                <DropdownMenuItem>View History</DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-destructive">
                                                    Deactivate Card
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}

