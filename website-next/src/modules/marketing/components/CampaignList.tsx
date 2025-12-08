'use client'

import { Campaign } from "@/payload-types"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Mail, MessageSquare, Send, Smartphone, Play, MoreHorizontal, FileText } from "lucide-react"
import { format } from "date-fns"
import { CreateCampaignDialog } from "./CreateCampaignDialog"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface CampaignListProps {
    campaigns: Campaign[]
}

export function CampaignList({ campaigns }: CampaignListProps) {
    const router = useRouter()
    const [sendingId, setSendingId] = useState<string | null>(null)

    const getIcon = (type: string) => {
        switch (type) {
            case 'email': return <Mail className="h-4 w-4" />
            case 'sms': return <Smartphone className="h-4 w-4" />
            case 'zalo': return <MessageSquare className="h-4 w-4" />
            default: return <Send className="h-4 w-4" />
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'sent': return 'bg-green-100 text-green-800'
            case 'processing': return 'bg-blue-100 text-blue-800'
            case 'scheduled': return 'bg-yellow-100 text-yellow-800'
            case 'failed': return 'bg-red-100 text-red-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    const handleSend = async (id: string) => {
        setSendingId(id)
        try {
            const res = await fetch(`/api/marketing/campaigns/${id}/send`, {
                method: 'POST'
            })
            
            if (!res.ok) throw new Error('Failed to send campaign')
            
            toast.success('Campaign execution started')
            router.refresh()
        } catch (error) {
            toast.error('Failed to send campaign')
            console.error(error)
        } finally {
            setSendingId(null)
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold">Recent Campaigns</h2>
                <CreateCampaignDialog />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {campaigns.map((campaign) => (
                    <Card key={campaign.id} className="hover:shadow-md transition-shadow flex flex-col">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium truncate pr-2">
                                {campaign.name}
                            </CardTitle>
                            <div className="flex items-center gap-2">
                                {getIcon(campaign.type)}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-6 w-6 p-0">
                                            <span className="sr-only">Open menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                        <DropdownMenuItem onClick={() => window.open(`/admin/collections/campaigns/${campaign.id}`, '_blank')} className="cursor-pointer">
                                            <FileText className="mr-2 h-4 w-4" />
                                            Full Edit (CMS)
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1">
                            <div className="flex flex-col gap-2">
                                <div className="flex justify-between items-center">
                                    <Badge variant="secondary" className={getStatusColor(campaign.status || 'draft')}>
                                        {campaign.status}
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">
                                        {campaign.scheduledAt ? format(new Date(campaign.scheduledAt), 'PP') : 'Draft'}
                                    </span>
                                </div>
                                
                                <p className="text-xs text-gray-500 line-clamp-2 mt-2">
                                    {campaign.content}
                                </p>

                                <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs border-t pt-2">
                                    <div>
                                        <div className="font-bold">{campaign.stats?.sentCount || 0}</div>
                                        <div className="text-muted-foreground">Sent</div>
                                    </div>
                                    <div>
                                        <div className="font-bold">{(campaign.stats as any)?.deliveredCount || 0}</div>
                                        <div className="text-muted-foreground">Delivered</div>
                                    </div>
                                    <div>
                                        <div className="font-bold">{(campaign.stats as any)?.failedCount || 0}</div>
                                        <div className="text-muted-foreground">Failed</div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-0">
                            {(campaign.status === 'draft' || campaign.status === 'scheduled') && (
                                <Button 
                                    size="sm" 
                                    className="w-full gap-2" 
                                    onClick={() => handleSend(campaign.id)}
                                    disabled={sendingId === campaign.id}
                                >
                                    <Play size={14} /> 
                                    {sendingId === campaign.id ? 'Sending...' : 'Send Now'}
                                </Button>
                            )}
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    )
}
