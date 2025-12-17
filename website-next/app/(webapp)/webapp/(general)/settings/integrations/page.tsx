"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { getIntegrationSettings, updateIntegrationSettings } from "@/modules/integrations/actions/settings"
import { Loader2, Save } from "lucide-react"

export default function IntegrationsPage() {
    const [settings, setSettings] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        loadSettings()
    }, [])

    async function loadSettings() {
        try {
            const data = await getIntegrationSettings()
            setSettings(data)
        } catch (error) {
            toast.error("Failed to load settings")
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        setSaving(true)
        try {
            await updateIntegrationSettings(settings)
            toast.success("Settings saved successfully")
        } catch (error) {
            toast.error("Failed to save settings")
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Integrations</h2>
                    <p className="text-muted-foreground">Manage external service connections.</p>
                </div>
                <Button onClick={handleSave} disabled={saving}>
                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                </Button>
            </div>

            <Tabs defaultValue="google" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="google">Google Business</TabsTrigger>
                    <TabsTrigger value="facebook">Facebook & Meta</TabsTrigger>
                    <TabsTrigger value="sms">SMS (Twilio)</TabsTrigger>
                </TabsList>

                <TabsContent value="google">
                    <Card>
                        <CardHeader>
                            <CardTitle>Google Business Profile</CardTitle>
                            <CardDescription>Connect your GMB account to sync reviews and bookings.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center space-x-2">
                                <Switch 
                                    checked={settings?.googleBusiness?.enabled}
                                    onCheckedChange={(checked) => setSettings({...settings, googleBusiness: {...settings.googleBusiness, enabled: checked}})}
                                />
                                <Label>Enable Integration</Label>
                            </div>
                            {settings?.googleBusiness?.enabled && (
                                <>
                                    <div className="space-y-2">
                                        <Label>Client ID</Label>
                                        <Input 
                                            value={settings?.googleBusiness?.clientId || ''}
                                            onChange={(e) => setSettings({...settings, googleBusiness: {...settings.googleBusiness, clientId: e.target.value}})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Client Secret</Label>
                                        <Input 
                                            type="password"
                                            value={settings?.googleBusiness?.clientSecret || ''}
                                            onChange={(e) => setSettings({...settings, googleBusiness: {...settings.googleBusiness, clientSecret: e.target.value}})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Location ID</Label>
                                        <Input 
                                            value={settings?.googleBusiness?.locationId || ''}
                                            onChange={(e) => setSettings({...settings, googleBusiness: {...settings.googleBusiness, locationId: e.target.value}})}
                                        />
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="facebook">
                    <Card>
                        <CardHeader>
                            <CardTitle>Facebook & Instagram</CardTitle>
                            <CardDescription>Connect Meta Pixel and Booking Button.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center space-x-2">
                                <Switch 
                                    checked={settings?.facebook?.enabled}
                                    onCheckedChange={(checked) => setSettings({...settings, facebook: {...settings.facebook, enabled: checked}})}
                                />
                                <Label>Enable Integration</Label>
                            </div>
                            {settings?.facebook?.enabled && (
                                <>
                                    <div className="space-y-2">
                                        <Label>Pixel ID</Label>
                                        <Input 
                                            value={settings?.facebook?.pixelId || ''}
                                            onChange={(e) => setSettings({...settings, facebook: {...settings.facebook, pixelId: e.target.value}})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Access Token</Label>
                                        <Input 
                                            type="password"
                                            value={settings?.facebook?.accessToken || ''}
                                            onChange={(e) => setSettings({...settings, facebook: {...settings.facebook, accessToken: e.target.value}})}
                                        />
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="sms">
                    <Card>
                        <CardHeader>
                            <CardTitle>SMS Gateway (Twilio)</CardTitle>
                            <CardDescription>Configure SMS notifications and marketing.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Account SID</Label>
                                <Input 
                                    value={settings?.twilioAccountSid || ''}
                                    onChange={(e) => setSettings({...settings, twilioAccountSid: e.target.value})}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Auth Token</Label>
                                <Input 
                                    type="password"
                                    value={settings?.twilioAuthToken || ''}
                                    onChange={(e) => setSettings({...settings, twilioAuthToken: e.target.value})}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>From Number</Label>
                                <Input 
                                    value={settings?.twilioFromNumber || ''}
                                    onChange={(e) => setSettings({...settings, twilioFromNumber: e.target.value})}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
