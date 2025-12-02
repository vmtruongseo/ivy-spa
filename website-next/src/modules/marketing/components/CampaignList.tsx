'use client'

import { Campaign } from "@/payload-types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mail, MessageSquare, Send, Smartphone } from "lucide-react"
import { format } from "date-fns"

interface CampaignListProps {
    campaigns: Campaign[]
}

export function CampaignList({ campaigns }: CampaignListProps) {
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
            case 'completed': return 'bg-green-100 text-green-800'
            case 'sending': return 'bg-blue-100 text-blue-800'
            case 'scheduled': return 'bg-yellow-100 text-yellow-800'
            case 'failed': return 'bg-red-100 text-red-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((campaign) => (
                <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {campaign.name}
                        </CardTitle>
                        {getIcon(campaign.type)}
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                                <Badge variant="secondary" className={getStatusColor(campaign.status || 'draft')}>
                                    {campaign.status}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                    {campaign.scheduledAt ? format(new Date(campaign.scheduledAt), 'PP') : 'Draft'}
                                </span>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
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
                </Card>
            ))}
        </div>
    )
}
