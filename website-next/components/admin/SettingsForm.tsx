'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  updateGeneralSettings, 
  updateNotificationSettings, 
  updateFinanceSettings, 
  updateCommissionSettings, 
  updateIntegrationSettings,
  updateClinicalSettings,
  updateModuleConfig,
  updateNFCSettings
} from '@/actions/settings'
import { runArchiveNotifications, runCleanupMedia } from '@/actions/maintenance'
import { toast } from 'sonner'
import { Trash2, Archive, DollarSign, Link as LinkIcon, Activity, Layers, Percent, Users, Package, Megaphone, CreditCard } from 'lucide-react'

export function SettingsForm({ 
  generalSettings, 
  notificationSettings,
  financeSettings,
  integrationSettings,
  clinicalSettings,
  moduleConfig,
  commissionSettings,
  nfcSettings
}: { 
  generalSettings: any, 
  notificationSettings: any,
  financeSettings?: any,
  integrationSettings?: any,
  clinicalSettings?: any,
  moduleConfig?: any,
  commissionSettings?: any,
  nfcSettings?: any
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentTab = searchParams.get('tab') || 'general'
  const [isSaving, setIsSaving] = useState(false)

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(searchParams)
    params.set('tab', value)
    router.push(`${pathname}?${params.toString()}`)
  }

  // General Settings State
  const [generalData, setGeneralData] = useState({
    siteName: generalSettings?.siteName || '',
    supportEmail: generalSettings?.supportEmail || '',
    phoneNumber: generalSettings?.phoneNumber || '',
    address: generalSettings?.address || '',
    defaultDateFormat: generalSettings?.localization?.defaultDateFormat || 'normal',
    defaultLanguage: generalSettings?.localization?.defaultLanguage || 'en',
    twoFactorEnabled: generalSettings?.security?.twoFactorEnabled || false,
    searchMode: generalSettings?.searchSettings?.mode || 'accuracy',
    showSearchInHeader: generalSettings?.searchSettings?.showInHeader ?? true,
  })

  // Notification Settings State
  const [notificationData, setNotificationData] = useState({
    pushGlobalEnabled: notificationSettings?.pushSettings?.globalEnabled ?? true,
    bookingEmailEnabled: notificationSettings?.bookingConfirmation?.enabled ?? true,
    bookingEmailSubject: notificationSettings?.bookingConfirmation?.subject || '',
    preTreatmentEnabled: notificationSettings?.preTreatment?.enabled ?? true,
    afterCareEnabled: notificationSettings?.afterCare?.enabled ?? true,
  })

  // Finance Settings State
  const [financeData, setFinanceData] = useState({
    currencyCode: financeSettings?.currency?.code || 'CAD',
    currencySymbol: financeSettings?.currency?.symbol || '$',
    decimalPlaces: financeSettings?.currency?.decimalPlaces ?? 0,
    locale: financeSettings?.locale || 'en-CA',
    enableTax: financeSettings?.tax?.enableTax ?? true,
    taxName: financeSettings?.tax?.taxName || 'HST',
    taxRate: financeSettings?.tax?.taxRate || 13,
    taxID: financeSettings?.tax?.taxID || '',
    nextInvoiceNumber: financeSettings?.invoicing?.nextInvoiceNumber || 1000,
    invoicePrefix: financeSettings?.invoicing?.invoicePrefix || 'INV-',
    footerNote: financeSettings?.invoicing?.footerNote || 'Thank you for your business!',
  })

  // Integration Settings State
  const [integrationData, setIntegrationData] = useState({
    // SMS
    twilioAccountSid: integrationSettings?.twilioAccountSid || '',
    twilioAuthToken: integrationSettings?.twilioAuthToken || '',
    twilioFromNumber: integrationSettings?.twilioFromNumber || '',
    
    // Online Consultation
    enableOnlineConsultation: integrationSettings?.enableOnlineConsultation ?? true,
    consultationEnableGoogleMeet: integrationSettings?.consultationEnableGoogleMeet ?? true,
    consultationEnableZoom: integrationSettings?.consultationEnableZoom ?? false,
    consultationEnableZalo: integrationSettings?.consultationEnableZalo ?? true,
    consultationEnableJitsi: integrationSettings?.consultationEnableJitsi ?? true,
    consultationEnableInternal: integrationSettings?.consultationEnableInternal ?? true,
    consultationDefaultPlatform: integrationSettings?.consultationDefaultPlatform || 'google-meet',
    
    // Zoom
    zoomApiKey: integrationSettings?.zoomApiKey || '',
    zoomApiSecret: integrationSettings?.zoomApiSecret || '',
    
    // Google Meet
    googleMeetClientId: integrationSettings?.googleMeetClientId || '',
    googleMeetClientSecret: integrationSettings?.googleMeetClientSecret || '',

    // Live Support
    enableLiveSupportVideo: integrationSettings?.enableLiveSupportVideo ?? true,
    supportEnableGoogleMeet: integrationSettings?.supportEnableGoogleMeet ?? false,
    supportEnableZoom: integrationSettings?.supportEnableZoom ?? false,
    supportEnableZalo: integrationSettings?.supportEnableZalo ?? true,
    supportEnableJitsi: integrationSettings?.supportEnableJitsi ?? true,
    supportEnableInternal: integrationSettings?.supportEnableInternal ?? true,
    supportDefaultPlatform: integrationSettings?.supportDefaultPlatform || 'internal',

    // Social
    whatsappApiToken: integrationSettings?.whatsappApiToken || '',
    whatsappPhoneNumberId: integrationSettings?.whatsappPhoneNumberId || '',
    whatsappVerifyToken: integrationSettings?.whatsappVerifyToken || '',
    zaloOaSecret: integrationSettings?.zaloOaSecret || '',
    zaloOaAccessToken: integrationSettings?.zaloOaAccessToken || '',

    // AI
    openaiApiKey: integrationSettings?.openaiApiKey || '',
    geminiApiKey: integrationSettings?.geminiApiKey || '',
    primaryAIProvider: integrationSettings?.primaryAIProvider || 'openai',
    openaiModel: integrationSettings?.openaiModel || 'gpt-4o',
    geminiModel: integrationSettings?.geminiModel || 'gemini-1.5-flash',

    // Marketing
    facebookPixelId: integrationSettings?.facebookPixelId || '',
    googleAnalyticsId: integrationSettings?.googleAnalyticsId || '',
  })

  // NFC Settings State
  const [nfcData, setNfcData] = useState({
    enabled: nfcSettings?.fraudDetection?.enabled ?? true,
    velocityLimitMinutes: nfcSettings?.fraudDetection?.velocityLimitMinutes || 5,
    maxTransactionsPerWindow: nfcSettings?.fraudDetection?.maxTransactionsPerWindow || 3,
    maxSpeedKmh: nfcSettings?.fraudDetection?.maxSpeedKmh || 800,
  })

  // Clinical Settings State
  const [clinicalData, setClinicalData] = useState({
    enableRecordLocking: clinicalSettings?.emrCompliance?.enableRecordLocking ?? true,
    lockAfterHours: clinicalSettings?.emrCompliance?.lockAfterHours || 24,
    enableTherapistSignature: clinicalSettings?.emrCompliance?.enableTherapistSignature ?? false,
  })

  // Module Config State
  const [moduleData, setModuleData] = useState({
    enableHr: moduleConfig?.enableHr ?? true,
    enableInventory: moduleConfig?.enableInventory ?? true,
    enableMarketing: moduleConfig?.enableMarketing ?? true,
    enableEmr: moduleConfig?.enableEmr ?? true,
    enableAi: moduleConfig?.enableAi ?? false,
    enableAnalytics: moduleConfig?.enableAnalytics ?? false,
    enableIntegrations: moduleConfig?.enableIntegrations ?? false,
    enableSupport: moduleConfig?.enableSupport ?? false,
    enableJourneyTracker: moduleConfig?.enableJourneyTracker ?? true,
    facilityType: moduleConfig?.facilityType || 'spa',
  })

  // Commission Settings State
  const [commissionData, setCommissionData] = useState({
    defaultServiceRate: commissionSettings?.defaultServiceRate || 5,
    defaultProductRate: commissionSettings?.defaultProductRate || 10,
  })

  const handleGeneralSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateGeneralSettings(generalData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('General settings updated')
    } else {
      toast.error('Failed to update settings')
    }
  }

  const handleNotificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateNotificationSettings(notificationData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('Notification settings updated')
    } else {
      toast.error('Failed to update settings')
    }
  }

  const handleFinanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateFinanceSettings(financeData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('Finance settings updated')
    } else {
      toast.error('Failed to update settings')
    }
  }

  const handleCommissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateCommissionSettings(commissionData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('Commission settings updated')
    } else {
      toast.error('Failed to update settings')
    }
  }

  const handleClinicalSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateClinicalSettings(clinicalData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('Clinical settings updated')
    } else {
      toast.error('Failed to update settings')
    }
  }

  const handleModuleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateModuleConfig(moduleData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('Module configuration updated')
      window.location.reload()
    } else {
      toast.error('Failed to update module configuration')
    }
  }

  const handleIntegrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateIntegrationSettings(integrationData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('Integration settings updated')
    } else {
      toast.error('Failed to update settings')
    }
  }

  const handleNFCSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateNFCSettings(nfcData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('NFC & Fraud settings updated')
    } else {
      toast.error('Failed to update settings')
    }
  }

  return (
    <Tabs defaultValue="general" value={currentTab} onValueChange={handleTabChange} className="space-y-4">
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
        <TabsTrigger value="finance">Finance & Tax</TabsTrigger>
        <TabsTrigger value="modules">Modules</TabsTrigger>
        <TabsTrigger value="clinical">Clinical & EMR</TabsTrigger>
        <TabsTrigger value="commission">Commission</TabsTrigger>
        <TabsTrigger value="integration">Integration</TabsTrigger>
        <TabsTrigger value="nfc">NFC & Fraud</TabsTrigger>
        <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
      </TabsList>
      
      <TabsContent value="general">
        <form onSubmit={handleGeneralSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>General Information</CardTitle>
              <CardDescription>
                Manage your site's core information and contact details.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="siteName">Site Name</Label>
                <Input 
                  id="siteName" 
                  value={generalData.siteName} 
                  onChange={(e) => setGeneralData({...generalData, siteName: e.target.value})} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="supportEmail">Support Email</Label>
                <Input 
                  id="supportEmail" 
                  type="email" 
                  value={generalData.supportEmail} 
                  onChange={(e) => setGeneralData({...generalData, supportEmail: e.target.value})} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input 
                  id="phoneNumber" 
                  value={generalData.phoneNumber} 
                  onChange={(e) => setGeneralData({...generalData, phoneNumber: e.target.value})} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">Address</Label>
                <Textarea 
                  id="address" 
                  value={generalData.address} 
                  onChange={(e) => setGeneralData({...generalData, address: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-4 mt-4">
                <div className="grid gap-2">
                  <Label htmlFor="searchMode">Search Mode</Label>
                  <Select 
                    value={generalData.searchMode} 
                    onValueChange={(value) => setGeneralData({ ...generalData, searchMode: value })}
                  >
                    <SelectTrigger id="searchMode">
                      <SelectValue placeholder="Select mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="accuracy">Accuracy (Fuzzy Matching)</SelectItem>
                      <SelectItem value="performance">Performance (Exact/Fast)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500">
                    Accuracy handles Vietnamese accents better but is slower.
                  </p>
                </div>

                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    id="showSearchInHeader"
                    checked={generalData.showSearchInHeader}
                    onCheckedChange={(checked) => setGeneralData({ ...generalData, showSearchInHeader: checked })}
                  />
                  <Label htmlFor="showSearchInHeader">Show Search in Header</Label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="defaultDateFormat">Default Date Format</Label>
                  <Select 
                    value={generalData.defaultDateFormat} 
                    onValueChange={(value) => setGeneralData({...generalData, defaultDateFormat: value})}
                  >
                    <SelectTrigger id="defaultDateFormat">
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal (YYYY-MM-DD)</SelectItem>
                      <SelectItem value="human">Human Friendly (e.g. 5 mins ago)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="defaultLanguage">Default Language</Label>
                  <Select 
                    value={generalData.defaultLanguage} 
                    onValueChange={(value) => setGeneralData({...generalData, defaultLanguage: value})}
                  >
                    <SelectTrigger id="defaultLanguage">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="vi">Vietnamese</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-4">
                <div className="space-y-0.5">
                  <Label className="text-base">Two-Factor Authentication</Label>
                  <div className="text-sm text-muted-foreground">
                    Require 2FA for admin accounts.
                  </div>
                </div>
                <Switch 
                  checked={generalData.twoFactorEnabled}
                  onCheckedChange={(checked) => setGeneralData({...generalData, twoFactorEnabled: checked})}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="notifications">
        <form onSubmit={handleNotificationSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Configure how the system sends alerts and confirmations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label className="text-base">Push Notifications</Label>
                  <div className="text-sm text-muted-foreground">
                    Master switch for all push notifications.
                  </div>
                </div>
                <Switch 
                  checked={notificationData.pushGlobalEnabled}
                  onCheckedChange={(checked) => setNotificationData({...notificationData, pushGlobalEnabled: checked})}
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Email Notifications</h3>
                <div className="grid gap-4 rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="bookingEmail">Booking Confirmations</Label>
                    <Switch 
                      id="bookingEmail"
                      checked={notificationData.bookingEmailEnabled}
                      onCheckedChange={(checked) => setNotificationData({...notificationData, bookingEmailEnabled: checked})}
                    />
                  </div>
                  {notificationData.bookingEmailEnabled && (
                    <div className="grid gap-2">
                      <Label htmlFor="emailSubject">Email Subject</Label>
                      <Input 
                        id="emailSubject" 
                        value={notificationData.bookingEmailSubject} 
                        onChange={(e) => setNotificationData({...notificationData, bookingEmailSubject: e.target.value})} 
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Automated Instructions</h3>
                <div className="grid gap-4 rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="preTreatment">Pre-Treatment Instructions</Label>
                    <Switch 
                      id="preTreatment"
                      checked={notificationData.preTreatmentEnabled}
                      onCheckedChange={(checked) => setNotificationData({...notificationData, preTreatmentEnabled: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="afterCare">After-Care Instructions</Label>
                    <Switch 
                      id="afterCare"
                      checked={notificationData.afterCareEnabled}
                      onCheckedChange={(checked) => setNotificationData({...notificationData, afterCareEnabled: checked})}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="finance">
        <form onSubmit={handleFinanceSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Finance & Tax Settings</CardTitle>
              <CardDescription>
                Configure your site's financial and tax-related settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-b pb-4 mb-4">
                <h3 className="text-lg font-medium mb-4">Currency Settings</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="currencyCode">Currency Code</Label>
                    <Select 
                      value={financeData.currencyCode} 
                      onValueChange={(value) => setFinanceData({...financeData, currencyCode: value})}
                    >
                      <SelectTrigger id="currencyCode">
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CAD">Canadian Dollar (CAD)</SelectItem>
                        <SelectItem value="USD">US Dollar (USD)</SelectItem>
                        <SelectItem value="VND">Vietnamese Dong (VND)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="currencySymbol">Currency Symbol</Label>
                    <Input 
                      id="currencySymbol" 
                      value={financeData.currencySymbol} 
                      onChange={(e) => setFinanceData({...financeData, currencySymbol: e.target.value})} 
                      placeholder="$, ₫, etc."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="decimalPlaces">Decimal Places</Label>
                    <Select 
                      value={String(financeData.decimalPlaces)} 
                      onValueChange={(value) => setFinanceData({...financeData, decimalPlaces: Number(value)})}
                    >
                      <SelectTrigger id="decimalPlaces">
                        <SelectValue placeholder="Select decimals" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">0 (e.g., 1,000 ₫)</SelectItem>
                        <SelectItem value="1">1 (e.g., $100.5)</SelectItem>
                        <SelectItem value="2">2 (e.g., $100.50)</SelectItem>
                        <SelectItem value="3">3 (e.g., $100.500)</SelectItem>
                        <SelectItem value="4">4 (e.g., $100.5000)</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500">
                      VND: 0 decimals, CAD/USD: 2 decimals recommended
                    </p>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="locale">Locale (Number Format)</Label>
                    <Select 
                      value={financeData.locale} 
                      onValueChange={(value) => setFinanceData({...financeData, locale: value})}
                    >
                      <SelectTrigger id="locale">
                        <SelectValue placeholder="Select locale" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en-CA">English (Canada)</SelectItem>
                        <SelectItem value="en-US">English (US)</SelectItem>
                        <SelectItem value="vi-VN">Vietnamese</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500">
                      Controls thousand separator: en-CA uses "," (1,000), vi-VN uses "." (1.000)
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 pt-4">
                <div className="space-y-0.5">
                  <Label className="text-base">Enable Tax</Label>
                  <div className="text-sm text-muted-foreground">
                    Toggle to enable or disable tax calculations.
                  </div>
                </div>
                <Switch 
                  checked={financeData.enableTax}
                  onCheckedChange={(checked) => setFinanceData({...financeData, enableTax: checked})}
                />
              </div>

              {financeData.enableTax && (
                <div className="space-y-4 pt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="taxName">Tax Name</Label>
                    <Input 
                      id="taxName" 
                      value={financeData.taxName} 
                      onChange={(e) => setFinanceData({...financeData, taxName: e.target.value})} 
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="taxRate">Tax Rate (%)</Label>
                    <Input 
                      id="taxRate" 
                      type="number"
                      value={financeData.taxRate} 
                      onChange={(e) => setFinanceData({...financeData, taxRate: Number(e.target.value)})} 
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="taxID">Tax ID</Label>
                    <Input 
                      id="taxID" 
                      value={financeData.taxID} 
                      onChange={(e) => setFinanceData({...financeData, taxID: e.target.value})} 
                    />
                  </div>
                </div>
              )}

              <div className="grid gap-2 pt-4">
                <Label htmlFor="nextInvoiceNumber">Next Invoice Number</Label>
                <Input 
                  id="nextInvoiceNumber" 
                  type="number"
                  value={financeData.nextInvoiceNumber} 
                  onChange={(e) => setFinanceData({...financeData, nextInvoiceNumber: Number(e.target.value)})} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="invoicePrefix">Invoice Prefix</Label>
                <Input 
                  id="invoicePrefix" 
                  value={financeData.invoicePrefix} 
                  onChange={(e) => setFinanceData({...financeData, invoicePrefix: e.target.value})} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="footerNote">Footer Note</Label>
                <Textarea 
                  id="footerNote" 
                  value={financeData.footerNote} 
                  onChange={(e) => setFinanceData({...financeData, footerNote: e.target.value})} 
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="modules">
        <form onSubmit={handleModuleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Module Configuration</CardTitle>
              <CardDescription>
                Enable or disable system modules based on your business needs.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Users className="h-6 w-6 text-blue-500" />
                    <div className="space-y-0.5">
                      <Label className="text-base">HR & Payroll</Label>
                      <div className="text-sm text-muted-foreground">
                        Staff management, attendance, and payroll.
                      </div>
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableHr}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableHr: checked})}
                  />
                </div>

                <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Package className="h-6 w-6 text-orange-500" />
                    <div className="space-y-0.5">
                      <Label className="text-base">Inventory</Label>
                      <div className="text-sm text-muted-foreground">
                        Stock tracking, suppliers, and purchase orders.
                      </div>
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableInventory}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableInventory: checked})}
                  />
                </div>

                <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Megaphone className="h-6 w-6 text-pink-500" />
                    <div className="space-y-0.5">
                      <Label className="text-base">Marketing</Label>
                      <div className="text-sm text-muted-foreground">
                        Loyalty program, campaigns, and promotions.
                      </div>
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableIntegrations}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableIntegrations: checked})}
                  />
                </div>

                <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Users className="h-6 w-6 text-blue-500" />
                    <div className="space-y-0.5">
                      <Label className="text-base">Customer Support Center</Label>
                      <div className="text-sm text-muted-foreground">
                        Ticketing, Live Chat, and Knowledge Base.
                      </div>
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableSupport}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableSupport: checked})}
                  />
                </div>

                <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Activity className="h-6 w-6 text-red-500" />
                    <div className="space-y-0.5">
                      <Label className="text-base">Clinical & EMR</Label>
                      <div className="text-sm text-muted-foreground">
                        Treatment records, consents, and medical history.
                      </div>
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableEmr}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableEmr: checked})}
                  />
                </div>

                <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Activity className="h-6 w-6 text-purple-500" />
                    <div className="space-y-0.5">
                      <Label className="text-base">Journey Tracker</Label>
                      <div className="text-sm text-muted-foreground">
                        Show Wait Time, Turnaround Time in Booking Details.
                      </div>
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableJourneyTracker}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableJourneyTracker: checked})}
                  />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <div className="grid gap-2">
                  <Label htmlFor="facilityType">Facility Type</Label>
                  <Select 
                    value={moduleData.facilityType} 
                    onValueChange={(value) => setModuleData({...moduleData, facilityType: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select facility type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="spa">Day Spa (Relaxation)</SelectItem>
                      <SelectItem value="medispa">Medical Spa (Clinical)</SelectItem>
                      <SelectItem value="clinic">Clinic (Medical Only)</SelectItem>
                      <SelectItem value="salon">Beauty Salon</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    This setting adjusts terminology and available features.
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="clinical">
        <form onSubmit={handleClinicalSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Clinical & EMR Settings</CardTitle>
              <CardDescription>
                Configure compliance and medical record settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
                <div className="space-y-0.5">
                  <Label className="text-base">Record Locking</Label>
                  <div className="text-sm text-muted-foreground">
                    Automatically lock treatment records after a set period.
                  </div>
                </div>
                <Switch 
                  checked={clinicalData.enableRecordLocking}
                  onCheckedChange={(checked) => setClinicalData({...clinicalData, enableRecordLocking: checked})}
                />
              </div>

              {clinicalData.enableRecordLocking && (
                <div className="grid gap-2">
                  <Label htmlFor="lockAfterHours">Lock After (Hours)</Label>
                  <Input 
                    id="lockAfterHours" 
                    type="number"
                    value={clinicalData.lockAfterHours} 
                    onChange={(e) => setClinicalData({...clinicalData, lockAfterHours: Number(e.target.value)})} 
                  />
                </div>
              )}

              <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
                <div className="space-y-0.5">
                  <Label className="text-base">Therapist Signature</Label>
                  <div className="text-sm text-muted-foreground">
                    Require digital signature from therapist on treatment records.
                  </div>
                </div>
                <Switch 
                  checked={clinicalData.enableTherapistSignature}
                  onCheckedChange={(checked) => setClinicalData({...clinicalData, enableTherapistSignature: checked})}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="commission">
        <form onSubmit={handleCommissionSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Commission Settings</CardTitle>
              <CardDescription>
                Configure default commission rates for services and products.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="defaultServiceRate">Default Service Commission (%)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="defaultServiceRate" 
                    type="number"
                    className="pl-9"
                    value={commissionData.defaultServiceRate} 
                    onChange={(e) => setCommissionData({...commissionData, defaultServiceRate: Number(e.target.value)})} 
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="defaultProductRate">Default Product Commission (%)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="defaultProductRate" 
                    type="number"
                    className="pl-9"
                    value={commissionData.defaultProductRate} 
                    onChange={(e) => setCommissionData({...commissionData, defaultProductRate: Number(e.target.value)})} 
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="integration">
        <form onSubmit={handleIntegrationSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Integrations</CardTitle>
              <CardDescription>
                Manage third-party integrations for SMS, Video, AI, and Marketing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              
              {/* SMS Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Megaphone className="h-5 w-5" /> SMS (Twilio)
                </h3>
                <div className="grid gap-4 pl-4 border-l-2 border-muted">
                  <div className="grid gap-2">
                    <Label htmlFor="twilioAccountSid">Account SID</Label>
                    <Input 
                      id="twilioAccountSid" 
                      type="password"
                      value={integrationData.twilioAccountSid} 
                      onChange={(e) => setIntegrationData({...integrationData, twilioAccountSid: e.target.value})} 
                      placeholder={integrationData.twilioAccountSid ? '••••••••' : ''}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="twilioAuthToken">Auth Token</Label>
                    <Input 
                      id="twilioAuthToken" 
                      type="password"
                      value={integrationData.twilioAuthToken} 
                      onChange={(e) => setIntegrationData({...integrationData, twilioAuthToken: e.target.value})} 
                      placeholder={integrationData.twilioAuthToken ? '••••••••' : ''}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="twilioFromNumber">From Number</Label>
                    <Input 
                      id="twilioFromNumber" 
                      value={integrationData.twilioFromNumber} 
                      onChange={(e) => setIntegrationData({...integrationData, twilioFromNumber: e.target.value})} 
                    />
                  </div>
                </div>
              </div>

              {/* Online Consultation Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium flex items-center gap-2">
                    <Users className="h-5 w-5" /> Online Consultation
                  </h3>
                  <Switch 
                    checked={integrationData.enableOnlineConsultation}
                    onCheckedChange={(checked) => setIntegrationData({...integrationData, enableOnlineConsultation: checked})}
                  />
                </div>
                
                {integrationData.enableOnlineConsultation && (
                  <div className="grid gap-4 pl-4 border-l-2 border-muted">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center justify-between border p-3 rounded">
                        <Label>Google Meet</Label>
                        <Switch 
                          checked={integrationData.consultationEnableGoogleMeet}
                          onCheckedChange={(checked) => setIntegrationData({...integrationData, consultationEnableGoogleMeet: checked})}
                        />
                      </div>
                      <div className="flex items-center justify-between border p-3 rounded">
                        <Label>Zoom</Label>
                        <Switch 
                          checked={integrationData.consultationEnableZoom}
                          onCheckedChange={(checked) => setIntegrationData({...integrationData, consultationEnableZoom: checked})}
                        />
                      </div>
                      <div className="flex items-center justify-between border p-3 rounded">
                        <Label>Zalo</Label>
                        <Switch 
                          checked={integrationData.consultationEnableZalo}
                          onCheckedChange={(checked) => setIntegrationData({...integrationData, consultationEnableZalo: checked})}
                        />
                      </div>
                      <div className="flex items-center justify-between border p-3 rounded">
                        <Label>Internal WebRTC</Label>
                        <Switch 
                          checked={integrationData.consultationEnableInternal}
                          onCheckedChange={(checked) => setIntegrationData({...integrationData, consultationEnableInternal: checked})}
                        />
                      </div>
                    </div>

                    <div className="grid gap-2">
                      <Label>Default Platform</Label>
                      <Select 
                        value={integrationData.consultationDefaultPlatform} 
                        onValueChange={(value) => setIntegrationData({...integrationData, consultationDefaultPlatform: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select platform" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="google-meet">Google Meet</SelectItem>
                          <SelectItem value="zoom">Zoom</SelectItem>
                          <SelectItem value="zalo">Zalo</SelectItem>
                          <SelectItem value="internal">Internal WebRTC</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </div>

              {/* Live Support Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium flex items-center gap-2">
                    <Activity className="h-5 w-5" /> Live Support (Video/Chat)
                  </h3>
                  <Switch 
                    checked={integrationData.enableLiveSupportVideo}
                    onCheckedChange={(checked) => setIntegrationData({...integrationData, enableLiveSupportVideo: checked})}
                  />
                </div>

                {integrationData.enableLiveSupportVideo && (
                  <div className="grid gap-4 pl-4 border-l-2 border-muted">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center justify-between border p-3 rounded">
                        <Label>Internal WebRTC</Label>
                        <Switch 
                          checked={integrationData.supportEnableInternal}
                          onCheckedChange={(checked) => setIntegrationData({...integrationData, supportEnableInternal: checked})}
                        />
                      </div>
                      <div className="flex items-center justify-between border p-3 rounded">
                        <Label>Zalo</Label>
                        <Switch 
                          checked={integrationData.supportEnableZalo}
                          onCheckedChange={(checked) => setIntegrationData({...integrationData, supportEnableZalo: checked})}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Social Channels */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <LinkIcon className="h-5 w-5" /> Social Channels
                </h3>
                <div className="grid gap-4 pl-4 border-l-2 border-muted">
                  <div className="space-y-2">
                    <Label className="font-semibold">Zalo OA</Label>
                    <div className="grid gap-2">
                      <Label htmlFor="zaloOaSecret">Secret Key</Label>
                      <Input 
                        id="zaloOaSecret" 
                        type="password"
                        value={integrationData.zaloOaSecret} 
                        onChange={(e) => setIntegrationData({...integrationData, zaloOaSecret: e.target.value})}
                        placeholder={integrationData.zaloOaSecret ? '••••••••' : ''}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="zaloOaAccessToken">Access Token</Label>
                      <Input 
                        id="zaloOaAccessToken" 
                        type="password"
                        value={integrationData.zaloOaAccessToken} 
                        onChange={(e) => setIntegrationData({...integrationData, zaloOaAccessToken: e.target.value})}
                        placeholder={integrationData.zaloOaAccessToken ? '••••••••' : ''}
                      />
                    </div>
                  </div>

                  <div className="space-y-2 pt-4 border-t">
                    <Label className="font-semibold">WhatsApp (Meta)</Label>
                    <div className="grid gap-2">
                      <Label htmlFor="whatsappApiToken">API Token</Label>
                      <Input 
                        id="whatsappApiToken" 
                        type="password"
                        value={integrationData.whatsappApiToken} 
                        onChange={(e) => setIntegrationData({...integrationData, whatsappApiToken: e.target.value})}
                        placeholder={integrationData.whatsappApiToken ? '••••••••' : ''}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Activity className="h-5 w-5" /> AI (OpenAI / Gemini)
                </h3>
                <div className="grid gap-4 pl-4 border-l-2 border-muted">
                  <div className="grid gap-2">
                    <Label>Primary Provider</Label>
                    <Select 
                      value={integrationData.primaryAIProvider} 
                      onValueChange={(value) => setIntegrationData({...integrationData, primaryAIProvider: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select provider" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="openai">OpenAI</SelectItem>
                        <SelectItem value="gemini">Google Gemini</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="openaiApiKey">OpenAI API Key</Label>
                    <Input 
                      id="openaiApiKey" 
                      type="password"
                      value={integrationData.openaiApiKey} 
                      onChange={(e) => setIntegrationData({...integrationData, openaiApiKey: e.target.value})} 
                      placeholder={integrationData.openaiApiKey ? '••••••••' : ''}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="geminiApiKey">Gemini API Key</Label>
                    <Input 
                      id="geminiApiKey" 
                      type="password"
                      value={integrationData.geminiApiKey} 
                      onChange={(e) => setIntegrationData({...integrationData, geminiApiKey: e.target.value})} 
                      placeholder={integrationData.geminiApiKey ? '••••••••' : ''}
                    />
                  </div>
                </div>
              </div>

              {/* Marketing Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Activity className="h-5 w-5" /> Marketing
                </h3>
                <div className="grid gap-4 pl-4 border-l-2 border-muted">
                  <div className="grid gap-2">
                    <Label htmlFor="facebookPixelId">Facebook Pixel ID</Label>
                    <Input 
                      id="facebookPixelId" 
                      value={integrationData.facebookPixelId} 
                      onChange={(e) => setIntegrationData({...integrationData, facebookPixelId: e.target.value})} 
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="googleAnalyticsId">Google Analytics ID</Label>
                    <Input 
                      id="googleAnalyticsId" 
                      value={integrationData.googleAnalyticsId} 
                      onChange={(e) => setIntegrationData({...integrationData, googleAnalyticsId: e.target.value})} 
                    />
                  </div>
                </div>
              </div>

            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="nfc">
        <form onSubmit={handleNFCSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>NFC & Fraud Detection</CardTitle>
              <CardDescription>
                Configure security thresholds for NFC card usage.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label className="text-base">Enable Fraud Detection</Label>
                  <div className="text-sm text-muted-foreground">
                    Automatically block suspicious transactions.
                  </div>
                </div>
                <Switch
                  checked={nfcData.enabled}
                  onCheckedChange={(checked) => setNfcData({ ...nfcData, enabled: checked })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="velocityLimitMinutes">Velocity Window (Minutes)</Label>
                  <Input
                    id="velocityLimitMinutes"
                    type="number"
                    value={nfcData.velocityLimitMinutes}
                    onChange={(e) => setNfcData({ ...nfcData, velocityLimitMinutes: parseInt(e.target.value) })}
                  />
                  <p className="text-xs text-muted-foreground">Time window to check for excessive usage.</p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="maxTransactionsPerWindow">Max Transactions</Label>
                  <Input
                    id="maxTransactionsPerWindow"
                    type="number"
                    value={nfcData.maxTransactionsPerWindow}
                    onChange={(e) => setNfcData({ ...nfcData, maxTransactionsPerWindow: parseInt(e.target.value) })}
                  />
                  <p className="text-xs text-muted-foreground">Max allowed transactions in window.</p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="maxSpeedKmh">Max Travel Speed (km/h)</Label>
                  <Input
                    id="maxSpeedKmh"
                    type="number"
                    value={nfcData.maxSpeedKmh}
                    onChange={(e) => setNfcData({ ...nfcData, maxSpeedKmh: parseInt(e.target.value) })}
                  />
                  <p className="text-xs text-muted-foreground">Impossible travel threshold.</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="maintenance">
        <Card>
          <CardHeader>
            <CardTitle>System Maintenance</CardTitle>
            <CardDescription>
              Run manual cleanup tasks to optimize system performance.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Archive className="w-4 h-4 text-orange-500" />
                  <Label className="text-base">Archive Old Notifications</Label>
                </div>
                <div className="text-sm text-muted-foreground">
                  Archive notifications older than 60 days.
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={async () => {
                  setIsSaving(true)
                  const res = await runArchiveNotifications()
                  setIsSaving(false)
                  if (res.success) {
                    toast.success('Notifications archived successfully')
                  } else {
                    toast.error('Failed to archive: ' + res.error)
                  }
                }}
                disabled={isSaving}
              >
                Run Archive
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Trash2 className="w-4 h-4 text-red-500" />
                  <Label className="text-base">Cleanup Orphaned Media</Label>
                </div>
                <div className="text-sm text-muted-foreground">
                  Remove media files not attached to any document.
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={async () => {
                  setIsSaving(true)
                  const res = await runCleanupMedia()
                  setIsSaving(false)
                  if (res.success) {
                    toast.success('Cleanup completed successfully')
                  } else {
                    toast.error('Failed to cleanup: ' + res.error)
                  }
                }}
                disabled={isSaving}
              >
                Run Cleanup
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

    </Tabs>
  )
}
