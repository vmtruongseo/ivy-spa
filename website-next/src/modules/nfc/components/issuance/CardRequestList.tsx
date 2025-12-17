'use client'

import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, LayoutList, LayoutGrid, Eye, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { getCardRequests, updateCardRequestStatus, bulkUpdateCardRequestStatus } from '../../actions/requestActions'

export function CardRequestList() {
    const [requests, setRequests] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
    const [activeTab, setActiveTab] = useState('pending')
    const [search, setSearch] = useState('')
    const [selectedIds, setSelectedIds] = useState<string[]>([])
    const [selectedRequest, setSelectedRequest] = useState<any>(null)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [successOpen, setSuccessOpen] = useState(false)
    const [approvedCustomer, setApprovedCustomer] = useState<any>(null)
    const { toast } = useToast()

    useEffect(() => {
        loadRequests()
    }, [])

    const loadRequests = async () => {
        setLoading(true)
        try {
            const data = await getCardRequests()
            setRequests(data)
            setSelectedIds([]) // Clear selection on reload
        } catch (error) {
            console.error('Failed to load requests:', error)
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to load card requests",
            })
        } finally {
            setLoading(false)
        }
    }

    const filteredRequests = requests.filter(req => {
        // Tab filter
        if (activeTab === 'pending' && req.status !== 'pending') return false
        if (activeTab === 'approved' && req.status !== 'approved') return false
        if (activeTab === 'completed' && (req.status !== 'completed' && req.status !== 'rejected')) return false
        
        // Search filter
        if (search) {
            const searchLower = search.toLowerCase()
            const customerName = req.customer?.name?.toLowerCase() || ''
            const customerPhone = req.customer?.phone || ''
            const customerCode = req.customer?.code?.toLowerCase() || ''
            return customerName.includes(searchLower) || 
                   customerPhone.includes(searchLower) || 
                   customerCode.includes(searchLower)
        }
        return true
    })

    const handleStatusChange = async (id: string, status: string, request?: any) => {
        try {
            await updateCardRequestStatus(id, status)
            toast({
                title: "Success",
                description: "Status updated successfully",
            })
            loadRequests()

            if (status === 'approved' && request) {
                setApprovedCustomer(request.customer)
                setSuccessOpen(true)
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to update status",
            })
        }
    }

    const handleBulkAction = async (status: string) => {
        if (selectedIds.length === 0) return
        try {
            await bulkUpdateCardRequestStatus(selectedIds, status)
            toast({ title: "Success", description: `Updated ${selectedIds.length} requests` })
            loadRequests()
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update requests" })
        }
    }

    const handleViewDetails = (request: any) => {
        setSelectedRequest(request)
        setDetailsOpen(true)
    }

    const toggleSelectAll = () => {
        if (selectedIds.length === filteredRequests.length && filteredRequests.length > 0) {
            setSelectedIds([])
        } else {
            setSelectedIds(filteredRequests.map(r => r.id))
        }
    }

    const toggleSelect = (id: string) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(i => i !== id))
        } else {
            setSelectedIds([...selectedIds, id])
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending': return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>
            case 'approved': return <Badge variant="default" className="bg-green-100 text-green-800">Approved</Badge>
            case 'completed': return <Badge variant="default" className="bg-blue-100 text-blue-800">Completed</Badge>
            case 'rejected': return <Badge variant="destructive">Rejected</Badge>
            default: return <Badge variant="outline">{status}</Badge>
        }
    }

    const renderContent = () => {
        if (viewMode === 'list') {
            return (
                <div className="border rounded-md mt-4">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]">
                                    <Checkbox 
                                        checked={selectedIds.length === filteredRequests.length && filteredRequests.length > 0}
                                        onCheckedChange={toggleSelectAll}
                                    />
                                </TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>ID</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredRequests.map((request) => (
                                <TableRow key={request.id}>
                                    <TableCell>
                                        <Checkbox 
                                            checked={selectedIds.includes(request.id)}
                                            onCheckedChange={() => toggleSelect(request.id)}
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{request.customer?.name}</TableCell>
                                    <TableCell>{request.customer?.code || request.customer?.phone}</TableCell>
                                    <TableCell className="capitalize">{request.type}</TableCell>
                                    <TableCell>{request.createdAt ? format(new Date(request.createdAt), 'PP') : '-'}</TableCell>
                                    <TableCell>{getStatusBadge(request.status)}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleViewDetails(request)}>
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            {request.status === 'pending' && (
                                                <Button variant="ghost" size="icon" className="text-green-600 hover:text-green-700 hover:bg-green-50" onClick={() => handleStatusChange(request.id, 'approved', request)}>
                                                    <CheckCircle className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredRequests.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                        No requests found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            )
        }

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                {filteredRequests.map((request) => (
                    <Card key={request.id} className={selectedIds.includes(request.id) ? 'ring-2 ring-primary' : ''}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <div className="flex items-center gap-2">
                                <Checkbox 
                                    checked={selectedIds.includes(request.id)}
                                    onCheckedChange={() => toggleSelect(request.id)}
                                />
                                <CardTitle className="text-sm font-medium">
                                    {request.customer?.name}
                                </CardTitle>
                            </div>
                            {getStatusBadge(request.status)}
                        </CardHeader>
                        <CardContent>
                            <div className="text-xs text-muted-foreground mb-4 ml-6">
                                ID: {request.customer?.code || request.customer?.phone}
                            </div>
                            <div className="space-y-2 text-sm ml-6">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Type:</span>
                                    <span className="capitalize">{request.type}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Date:</span>
                                    <span>{request.createdAt ? format(new Date(request.createdAt), 'PP') : '-'}</span>
                                </div>
                                <div className="flex justify-end mt-4">
                                    <Button variant="outline" size="sm" onClick={() => handleViewDetails(request)}>
                                        View Details
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
                {filteredRequests.length === 0 && (
                    <div className="col-span-full text-center py-8 text-muted-foreground">
                        No requests found
                    </div>
                )}
            </div>
        )
    }

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    return (
        <div className="space-y-6">
            <Tabs defaultValue="pending" value={activeTab} onValueChange={setActiveTab} className="w-full">
                <div className="flex flex-col md:flex-row justify-between gap-4 items-center mb-4">
                    <TabsList>
                        <TabsTrigger value="pending">Pending</TabsTrigger>
                        <TabsTrigger value="approved">Approved</TabsTrigger>
                        <TabsTrigger value="completed">History</TabsTrigger>
                    </TabsList>

                    <div className="flex gap-4 flex-1 items-center justify-end w-full md:w-auto">
                        {selectedIds.length > 0 && (
                            <div className="flex gap-2 mr-4">
                                <Button size="sm" variant="outline" onClick={() => handleBulkAction('approved')} className="text-green-600 border-green-200 hover:bg-green-50">
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Approve ({selectedIds.length})
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => handleBulkAction('rejected')} className="text-red-600 border-red-200 hover:bg-red-50">
                                    <XCircle className="w-4 h-4 mr-2" />
                                    Reject ({selectedIds.length})
                                </Button>
                            </div>
                        )}
                        <Input 
                            placeholder="Search by name or ID..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="max-w-sm"
                        />
                        <div className="flex gap-2 border rounded-md p-1">
                            <Button 
                                variant={viewMode === 'list' ? 'secondary' : 'ghost'} 
                                size="icon" 
                                onClick={() => setViewMode('list')}
                                className="h-8 w-8"
                            >
                                <LayoutList className="h-4 w-4" />
                            </Button>
                            <Button 
                                variant={viewMode === 'grid' ? 'secondary' : 'ghost'} 
                                size="icon" 
                                onClick={() => setViewMode('grid')}
                                className="h-8 w-8"
                            >
                                <LayoutGrid className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                <TabsContent value="pending" className="mt-0">
                    {renderContent()}
                </TabsContent>
                <TabsContent value="approved" className="mt-0">
                    {renderContent()}
                </TabsContent>
                <TabsContent value="completed" className="mt-0">
                    {renderContent()}
                </TabsContent>
            </Tabs>

            <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Request Details</DialogTitle>
                    </DialogHeader>
                    {selectedRequest && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Customer</Label>
                                    <div className="font-medium">{selectedRequest.customer?.name}</div>
                                </div>
                                <div>
                                    <Label>Type</Label>
                                    <div className="capitalize">{selectedRequest.type}</div>
                                </div>
                                <div>
                                    <Label>Status</Label>
                                    <div className="capitalize">{selectedRequest.status}</div>
                                </div>
                                <div>
                                    <Label>Date</Label>
                                    <div>{selectedRequest.createdAt ? format(new Date(selectedRequest.createdAt), 'PP') : '-'}</div>
                                </div>
                            </div>
                            <div>
                                <Label>Reason</Label>
                                <div className="p-2 bg-gray-50 rounded-md text-sm min-h-[60px]">
                                    {selectedRequest.reason || 'No reason provided'}
                                </div>
                            </div>
                            {selectedRequest.status === 'pending' && (
                                <div className="flex gap-2 justify-end mt-4">
                                    <Button variant="outline" onClick={() => {
                                        handleStatusChange(selectedRequest.id, 'rejected')
                                        setDetailsOpen(false)
                                    }} className="text-red-600 hover:bg-red-50">
                                        Reject
                                    </Button>
                                    <Button onClick={() => {
                                        handleStatusChange(selectedRequest.id, 'approved', selectedRequest)
                                        setDetailsOpen(false)
                                    }} className="bg-green-600 hover:bg-green-700">
                                        Approve
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="text-green-600 flex items-center gap-2">
                            <CheckCircle className="w-5 h-5" />
                            Request Approved
                        </DialogTitle>
                        <DialogDescription>
                            The card request has been approved successfully.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <p className="text-sm text-gray-600 mb-4">
                            You now need to issue a physical card for <strong>{approvedCustomer?.name}</strong> to complete this request.
                        </p>
                        <div className="bg-blue-50 p-4 rounded-md border border-blue-100">
                            <h4 className="font-medium text-blue-900 mb-1">Next Steps:</h4>
                            <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
                                <li>Go to the <strong>Issue Card</strong> page.</li>
                                <li>Select <strong>{approvedCustomer?.name}</strong> from the customer list.</li>
                                <li>Place a blank card on the reader.</li>
                                <li>Click <strong>Write Card</strong>.</li>
                            </ol>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSuccessOpen(false)}>Close</Button>
                        <Button 
                            className="bg-ivy-primary hover:bg-ivy-primary/90"
                            onClick={() => window.location.href = '/webapp/nfc/issue'}
                        >
                            Go to Issue Card
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

