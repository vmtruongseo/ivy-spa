'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Lock, AlertTriangle, MoreVertical, History, FileWarning, Loader2 } from 'lucide-react'
import { updateCardStatus, getCardHistory, reportLostCard } from '../../actions/cardActions'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

interface CardActionsProps {
    cardId: string
    status: 'active' | 'locked' | 'lost' | 'inactive'
    customerId: string
}

export const CardActions = ({ cardId, status, customerId }: CardActionsProps) => {
    const [loading, setLoading] = useState(false)
    const [historyOpen, setHistoryOpen] = useState(false)
    const [lostOpen, setLostOpen] = useState(false)
    const [logs, setLogs] = useState<any[]>([])
    const [loadingHistory, setLoadingHistory] = useState(false)
    const [lostReason, setLostReason] = useState('')

    const handleLock = async () => {
        setLoading(true)
        try {
            await updateCardStatus(cardId, 'locked')
            toast.success('Card locked successfully')
        } catch (error) {
            toast.error('Failed to lock card')
        } finally {
            setLoading(false)
        }
    }

    const handleViewHistory = async () => {
        setHistoryOpen(true)
        setLoadingHistory(true)
        try {
            const history = await getCardHistory(cardId)
            setLogs(history)
        } catch (error) {
            toast.error('Failed to load history')
        } finally {
            setLoadingHistory(false)
        }
    }

    const handleReportLost = async () => {
        if (!lostReason.trim()) {
            toast.error('Please provide a reason')
            return
        }
        setLoading(true)
        try {
            await reportLostCard(cardId, lostReason, customerId)
            toast.success('Card reported as lost. A replacement request has been sent.')
            setLostOpen(false)
        } catch (error) {
            toast.error('Failed to report lost card')
        } finally {
            setLoading(false)
        }
    }

    if (status !== 'active') {
        return (
            <div className="flex gap-2 w-full">
                <Button variant="outline" disabled className="flex-1 opacity-50 cursor-not-allowed">
                    {status === 'locked' ? 'Card Locked' : 'Card Lost'}
                </Button>
                <Button variant="outline" size="icon" onClick={handleViewHistory}>
                    <History className="w-4 h-4" />
                </Button>
                
                {/* History Modal for Inactive Cards */}
                <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
                    <DialogContent className="max-w-3xl">
                        <DialogHeader>
                            <DialogTitle>Transaction History</DialogTitle>
                        </DialogHeader>
                        <div className="max-h-[60vh] overflow-y-auto">
                            {loadingHistory ? (
                                <div className="flex justify-center py-8">
                                    <Loader2 className="w-8 h-8 animate-spin text-ivy-primary" />
                                </div>
                            ) : logs.length === 0 ? (
                                <p className="text-center py-8 text-gray-500">No transactions found.</p>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Action</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Details</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {logs.map((log) => (
                                            <TableRow key={log.id}>
                                                <TableCell>{new Date(log.createdAt).toLocaleString()}</TableCell>
                                                <TableCell className="capitalize">{log.action.replace('_', ' ')}</TableCell>
                                                <TableCell>
                                                    <Badge variant={log.status === 'success' ? 'outline' : 'destructive'}>
                                                        {log.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right font-mono text-xs">
                                                    {JSON.stringify(log.metadata || {})}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        )
    }

    return (
        <>
            <div className="flex gap-2 w-full">
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="outline" className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">
                            <Lock className="w-4 h-4 mr-2" />
                            Lock Card
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Lock this card?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will temporarily disable the card. You can unlock it later by contacting support.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleLock} className="bg-red-600 hover:bg-red-700">
                                Lock Card
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon">
                            <MoreVertical className="w-4 h-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={handleViewHistory}>
                            <History className="w-4 h-4 mr-2" />
                            History
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLostOpen(true)} className="text-red-600 focus:text-red-600">
                            <FileWarning className="w-4 h-4 mr-2" />
                            Report Lost
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* History Modal */}
            <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Transaction History</DialogTitle>
                    </DialogHeader>
                    <div className="max-h-[60vh] overflow-y-auto">
                        {loadingHistory ? (
                            <div className="flex justify-center py-8">
                                <Loader2 className="w-8 h-8 animate-spin text-ivy-primary" />
                            </div>
                        ) : logs.length === 0 ? (
                            <p className="text-center py-8 text-gray-500">No transactions found.</p>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Details</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {logs.map((log) => (
                                        <TableRow key={log.id}>
                                            <TableCell>{new Date(log.createdAt).toLocaleString()}</TableCell>
                                            <TableCell className="capitalize">{log.action.replace('_', ' ')}</TableCell>
                                            <TableCell>
                                                <Badge variant={log.status === 'success' ? 'outline' : 'destructive'}>
                                                    {log.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right font-mono text-xs">
                                                {JSON.stringify(log.metadata || {})}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Report Lost Modal */}
            <Dialog open={lostOpen} onOpenChange={setLostOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Report Lost Card</DialogTitle>
                        <DialogDescription>
                            This will permanently deactivate your current card and request a replacement.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Reason / Details</Label>
                            <Textarea 
                                placeholder="Where did you lose it? Any other details?"
                                value={lostReason}
                                onChange={(e) => setLostReason(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setLostOpen(false)}>Cancel</Button>
                        <Button 
                            onClick={handleReportLost} 
                            disabled={loading || !lostReason.trim()}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileWarning className="w-4 h-4 mr-2" />}
                            Report & Request New
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
