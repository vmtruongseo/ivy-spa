"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { submitLeaveRequest, getMyLeaveRequests, getPendingLeaveRequests, approveLeaveRequest } from "../actions/leave"
import { LeaveRequest } from "@/payload-types"
import { format } from "date-fns"
import { Loader2, Check, X } from "lucide-react"

export function LeaveRequestManager() {
    const { data: session } = useSession()
    const [activeTab, setActiveTab] = useState("my-requests")
    const [myRequests, setMyRequests] = useState<LeaveRequest[]>([])
    const [pendingRequests, setPendingRequests] = useState<LeaveRequest[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Form State
    const [leaveType, setLeaveType] = useState<string>("annual")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    const [reason, setReason] = useState("")

    const isManager = session?.user?.role === 'admin' || session?.user?.role === 'manager'

    useEffect(() => {
        if (session?.user?.id) {
            loadMyRequests()
            if (isManager) {
                loadPendingRequests()
            }
        }
    }, [session, isManager])

    async function loadMyRequests() {
        if (!session?.user?.id) return
        setIsLoading(true)
        try {
            const data = await getMyLeaveRequests(session.user.id)
            setMyRequests(data)
        } catch (error) {
            toast.error("Failed to load leave requests")
        } finally {
            setIsLoading(false)
        }
    }

    async function loadPendingRequests() {
        try {
            const data = await getPendingLeaveRequests()
            setPendingRequests(data)
        } catch (error) {
            console.error(error)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!session?.user?.id) return

        setIsSubmitting(true)
        try {
            await submitLeaveRequest(session.user.id, {
                type: leaveType as any,
                startDate,
                endDate,
                reason
            })
            toast.success("Leave request submitted")
            setReason("")
            setStartDate("")
            setEndDate("")
            loadMyRequests()
        } catch (error) {
            toast.error("Failed to submit request")
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleApproval(requestId: string, status: 'approved' | 'rejected') {
        if (!session?.user?.id) return
        try {
            await approveLeaveRequest(requestId, session.user.id, status)
            toast.success(`Request ${status}`)
            loadPendingRequests()
        } catch (error) {
            toast.error("Action failed")
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved': return <Badge className="bg-green-500">Approved</Badge>
            case 'rejected': return <Badge variant="destructive">Rejected</Badge>
            default: return <Badge variant="secondary">Pending</Badge>
        }
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Leave Management</CardTitle>
            </CardHeader>
            <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="my-requests">My Requests</TabsTrigger>
                        {isManager && <TabsTrigger value="approvals">Approvals ({pendingRequests.length})</TabsTrigger>}
                    </TabsList>

                    <TabsContent value="my-requests" className="space-y-6">
                        {/* New Request Form */}
                        <div className="p-4 border rounded-lg bg-slate-50 space-y-4">
                            <h3 className="font-medium">New Request</h3>
                            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label>Leave Type</Label>
                                    <Select value={leaveType} onValueChange={setLeaveType}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="annual">Annual Leave</SelectItem>
                                            <SelectItem value="sick">Sick Leave</SelectItem>
                                            <SelectItem value="unpaid">Unpaid Leave</SelectItem>
                                            <SelectItem value="maternity">Maternity/Paternity</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Reason</Label>
                                    <Input 
                                        placeholder="Reason for leave..." 
                                        value={reason}
                                        onChange={(e) => setReason(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Start Date</Label>
                                    <Input 
                                        type="date" 
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>End Date</Label>
                                    <Input 
                                        type="date" 
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Submit Request
                                    </Button>
                                </div>
                            </form>
                        </div>

                        {/* My Requests List */}
                        <div className="space-y-4">
                            <h3 className="font-medium">History</h3>
                            {isLoading ? (
                                <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
                            ) : (
                                <div className="space-y-2">
                                    {myRequests.map((req) => (
                                        <div key={req.id} className="flex items-center justify-between p-3 border rounded bg-white">
                                            <div>
                                                <div className="font-medium capitalize">{req.type} Leave</div>
                                                <div className="text-sm text-muted-foreground">
                                                    {format(new Date(req.startDate), 'MMM d')} - {format(new Date(req.endDate), 'MMM d, yyyy')}
                                                </div>
                                                <div className="text-xs text-muted-foreground mt-1">"{req.reason || ''}"</div>
                                            </div>
                                            <div>{getStatusBadge(req.status || 'pending')}</div>
                                        </div>
                                    ))}
                                    {myRequests.length === 0 && <div className="text-center text-muted-foreground py-4">No requests found</div>}
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    {isManager && (
                        <TabsContent value="approvals">
                            <div className="space-y-4">
                                {pendingRequests.map((req) => (
                                    <div key={req.id} className="flex items-center justify-between p-4 border rounded bg-white">
                                        <div>
                                            <div className="font-medium">
                                                {typeof req.staff === 'object' ? (req.staff as any).name : 'Unknown Staff'}
                                            </div>
                                            <div className="text-sm capitalize text-blue-600">{req.type} Leave</div>
                                            <div className="text-sm text-muted-foreground">
                                                {format(new Date(req.startDate), 'MMM d')} - {format(new Date(req.endDate), 'MMM d, yyyy')}
                                            </div>
                                            <div className="text-sm mt-1 italic">"{req.reason}"</div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50" onClick={() => handleApproval(req.id, 'approved')}>
                                                <Check className="h-4 w-4 mr-1" /> Approve
                                            </Button>
                                            <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleApproval(req.id, 'rejected')}>
                                                <X className="h-4 w-4 mr-1" /> Reject
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                {pendingRequests.length === 0 && <div className="text-center text-muted-foreground py-8">No pending approvals</div>}
                            </div>
                        </TabsContent>
                    )}
                </Tabs>
            </CardContent>
        </Card>
    )
}
