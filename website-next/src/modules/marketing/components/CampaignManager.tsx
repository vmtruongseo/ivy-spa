"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { Loader2, Send } from "lucide-react"
import { sendCampaign } from "../actions/campaigns"

export function CampaignManager() {
    const [title, setTitle] = useState("")
    const [message, setMessage] = useState("")
    const [channel, setChannel] = useState("sms")
    const [targetAudience, setTargetAudience] = useState("all")
    const [isSending, setIsSending] = useState(false)

    async function handleSend() {
        if (!message || !title) {
            toast.error("Please fill in all fields")
            return
        }

        setIsSending(true)
        try {
            const result = await sendCampaign({
                title,
                message,
                channel,
                targetAudience
            })
            
            if (result.success) {
                toast.success(`Campaign sent to ${result.count} recipients`)
                setTitle("")
                setMessage("")
            } else {
                toast.error("Failed to send campaign")
            }
        } catch (error) {
            toast.error("An error occurred")
        } finally {
            setIsSending(false)
        }
    }

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Create Marketing Campaign</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label>Campaign Title</Label>
                    <Input 
                        placeholder="e.g., December Promo" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Channel</Label>
                        <Select value={channel} onValueChange={setChannel}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="sms">SMS</SelectItem>
                                <SelectItem value="email">Email</SelectItem>
                                <SelectItem value="push">Push Notification</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Target Audience</Label>
                        <Select value={targetAudience} onValueChange={setTargetAudience}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Customers</SelectItem>
                                <SelectItem value="vip">VIP Members</SelectItem>
                                <SelectItem value="inactive">Inactive ({'>'}30 days)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Message Content</Label>
                    <Textarea 
                        placeholder="Type your message here..." 
                        className="h-32"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground text-right">
                        {message.length} characters
                    </p>
                </div>

                <Button className="w-full" onClick={handleSend} disabled={isSending}>
                    {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    Launch Campaign
                </Button>
            </CardContent>
        </Card>
    )
}
