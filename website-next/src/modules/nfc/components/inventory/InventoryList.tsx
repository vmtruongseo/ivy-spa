'use client'

import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { getCards, updateCardStatus, unlinkCard, registerCard } from '../../actions/cardActions'
import { Loader2, Eye, Edit, Trash, Filter, Scan, StopCircle, CheckCircle2, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { useNFC } from '../../hooks/useNFC'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function InventoryList() {
    const [cards, setCards] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('all')
    const { toast } = useToast()
    const [selectedCard, setSelectedCard] = useState<any>(null)
    const [isViewOpen, setIsViewOpen] = useState(false)
    const [isEditOpen, setIsEditOpen] = useState(false)
    
    // Scanning state
    const { startScan, stopScan, isScanning, isSupported, isBridgeConnected, isUSBConnected } = useNFC()
    const [isScanModalOpen, setIsScanModalOpen] = useState(false)
    const [scanLogs, setScanLogs] = useState<any[]>([])

    useEffect(() => {
        loadCards()
    }, [])

    const handleStartScan = () => {
        setIsScanModalOpen(true)
        setScanLogs([])
        startScan(async (message, uid) => {
            if (!uid) return

            // Add to log immediately as processing
            const logId = Date.now()
            setScanLogs(prev => [{ id: logId, uid, status: 'processing', time: new Date() }, ...prev])
            
            try {
                const result = await registerCard(uid)
                setScanLogs(prev => prev.map(log => 
                    log.id === logId 
                        ? { ...log, status: result.success ? 'success' : 'error', message: result.message } 
                        : log
                ))
                if (result.success) {
                    // toast({ title: "Card Registered", description: `UID: ${uid}` })
                    loadCards() // Refresh list in background
                }
            } catch (e) {
                setScanLogs(prev => prev.map(log => 
                    log.id === logId 
                        ? { ...log, status: 'error', message: 'Failed to register' } 
                        : log
                ))
            }
        })
    }

    const handleStopScan = () => {
        stopScan()
        setIsScanModalOpen(false)
    }

    const loadCards = async () => {
        setLoading(true)
        try {
            const data = await getCards({ limit: 100 })
            setCards(data.docs)
        } catch (error) {
            console.error('Failed to load cards:', error)
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to load inventory",
            })
        } finally {
            setLoading(false)
        }
    }

    const filteredCards = cards.filter(card => {
        if (filter === 'available') return !card.customer
        if (filter === 'issued') return !!card.customer
        return true
    })

    const handleView = (card: any) => {
        setSelectedCard(card)
        setIsViewOpen(true)
    }

    const handleEdit = (card: any) => {
        setSelectedCard(card)
        setIsEditOpen(true)
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this card?')) return
        // Implement delete action if needed, or just unlink/lock
        // For now, let's assume we just lock it
        try {
            await updateCardStatus(id, 'locked')
            toast({ title: "Success", description: "Card locked" })
            loadCards()
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to lock card" })
        }
    }

    const handleUnlink = async (id: string) => {
        if (!confirm('Unlink this card from customer?')) return
        try {
            await unlinkCard(id)
            toast({ title: "Success", description: "Card unlinked" })
            loadCards()
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to unlink card" })
        }
    }

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <Button 
                    variant={filter === 'all' ? 'default' : 'outline'} 
                    onClick={() => setFilter('all')}
                >
                    All Cards
                </Button>
                <Button 
                    variant={filter === 'issued' ? 'default' : 'outline'} 
                    onClick={() => setFilter('issued')}
                >
                    Issued
                </Button>
                <Button 
                    variant={filter === 'available' ? 'default' : 'outline'} 
                    onClick={() => setFilter('available')}
                >
                    Available
                </Button>
                <div className="flex-1" />
                {(isSupported || isBridgeConnected || isUSBConnected) && (
                    <Button 
                        className="bg-[#0ABAB5] hover:bg-[#009B95] text-white"
                        onClick={handleStartScan}
                    >
                        <Scan className="mr-2 h-4 w-4" />
                        Scan to Inventory
                    </Button>
                )}
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>UID</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredCards.map((card) => (
                            <TableRow key={card.id}>
                                <TableCell className="font-mono">{card.uid}</TableCell>
                                <TableCell>{card.type}</TableCell>
                                <TableCell>
                                    <Badge variant={card.status === 'active' ? 'default' : 'secondary'}>
                                        {card.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    {card.customer ? (
                                        <span className="text-blue-600 font-medium">
                                            {typeof card.customer === 'object' ? card.customer.fullName : 'Linked'}
                                        </span>
                                    ) : (
                                        <span className="text-muted-foreground">-</span>
                                    )}
                                </TableCell>
                                <TableCell>{card.createdAt ? format(new Date(card.createdAt), 'PP') : '-'}</TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={() => handleView(card)}>
                                                <Eye className="mr-2 h-4 w-4" /> View Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleEdit(card)}>
                                                <Edit className="mr-2 h-4 w-4" /> Edit Status
                                            </DropdownMenuItem>
                                            {card.customer && (
                                                <DropdownMenuItem onClick={() => handleUnlink(card.id)}>
                                                    <Trash className="mr-2 h-4 w-4" /> Unlink
                                                </DropdownMenuItem>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* View Modal */}
            <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Card Details</DialogTitle>
                    </DialogHeader>
                    {selectedCard && (
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">UID</Label>
                                <div className="col-span-3 font-mono">{selectedCard.uid}</div>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Type</Label>
                                <div className="col-span-3">{selectedCard.type}</div>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Status</Label>
                                <div className="col-span-3">{selectedCard.status}</div>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Customer</Label>
                                <div className="col-span-3">
                                    {selectedCard.customer ? (typeof selectedCard.customer === 'object' ? selectedCard.customer.fullName : 'Linked') : 'None'}
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit Modal (Simplified) */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Card</DialogTitle>
                        <DialogDescription>
                            Update card status.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedCard && (
                        <div className="flex gap-2 justify-center py-4">
                            <Button onClick={() => { updateCardStatus(selectedCard.id, 'active'); setIsEditOpen(false); loadCards(); }}>
                                Set Active
                            </Button>
                            <Button variant="destructive" onClick={() => { updateCardStatus(selectedCard.id, 'locked'); setIsEditOpen(false); loadCards(); }}>
                                Lock Card
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Continuous Scan Modal */}
            <Dialog open={isScanModalOpen} onOpenChange={(open) => !open && handleStopScan()}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Scan className="h-5 w-5 text-[#0ABAB5]" />
                            Continuous Scan Mode
                        </DialogTitle>
                        <DialogDescription>
                            Tap cards on the reader to add them to inventory automatically.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="flex flex-col items-center justify-center py-6 space-y-4">
                        <div className="relative">
                            <div className="absolute inset-0 bg-[#0ABAB5]/20 rounded-full animate-ping" />
                            <div className="relative bg-[#0ABAB5]/10 p-4 rounded-full">
                                <Scan className="h-12 w-12 text-[#0ABAB5]" />
                            </div>
                        </div>
                        <p className="text-sm text-muted-foreground animate-pulse">
                            Listening for NFC tags...
                        </p>
                    </div>

                    <div className="border rounded-md">
                        <div className="bg-muted/50 p-2 text-xs font-medium text-muted-foreground border-b">
                            Recent Scans
                        </div>
                        <ScrollArea className="h-[200px]">
                            <div className="p-2 space-y-2">
                                {scanLogs.length === 0 && (
                                    <div className="text-center py-8 text-xs text-muted-foreground">
                                        No cards scanned yet
                                    </div>
                                )}
                                {scanLogs.map((log) => (
                                    <div key={log.id} className="flex items-center justify-between text-sm p-2 rounded bg-background border">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-xs">{log.uid}</span>
                                            <span className="text-xs text-muted-foreground">
                                                {format(log.time, 'HH:mm:ss')}
                                            </span>
                                        </div>
                                        <div>
                                            {log.status === 'processing' && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                                            {log.status === 'success' && (
                                                <div className="flex items-center gap-1 text-green-600">
                                                    <CheckCircle2 className="h-4 w-4" />
                                                    <span className="text-xs">Added</span>
                                                </div>
                                            )}
                                            {log.status === 'error' && (
                                                <div className="flex items-center gap-1 text-red-500" title={log.message}>
                                                    <AlertCircle className="h-4 w-4" />
                                                    <span className="text-xs">{log.message === 'Card already exists' ? 'Exists' : 'Error'}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </div>

                    <DialogFooter>
                        <Button variant="destructive" onClick={handleStopScan} className="w-full">
                            <StopCircle className="mr-2 h-4 w-4" />
                            Stop Scanning
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

