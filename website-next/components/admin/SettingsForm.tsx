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
import { updateGeneralSettings, updateNotificationSettings, updateFinanceSettings } from '@/actions/settings'
import { runArchiveNotifications, runCleanupMedia } from '@/actions/maintenance'
import { toast } from 'sonner'
import { Trash2, Archive } from 'lucide-react'

export function SettingsForm({ 
  generalSettings, 
  notificationSettings,
  financeSettings,
  clinicalSettings,
  moduleConfig
}: { 
  generalSettings: any, 
  notificationSettings: any,
  financeSettings?: any,
  clinicalSettings?: any,
  moduleConfig?: any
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
    enableTax: financeSettings?.tax?.enableTax ?? true,
    taxName: financeSettings?.tax?.taxName || 'HST',
    taxRate: financeSettings?.tax?.taxRate || 13,
    taxID: financeSettings?.tax?.taxID || '',
    nextInvoiceNumber: financeSettings?.invoicing?.nextInvoiceNumber || 1000,
    invoicePrefix: financeSettings?.invoicing?.invoicePrefix || 'INV-',
    footerNote: financeSettings?.invoicing?.footerNote || 'Thank you for your business!',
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

  return (
    <Tabs defaultValue="general" value={currentTab} onValueChange={handleTabChange} className="space-y-4">
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
        <TabsTrigger value="finance">Finance & Tax</TabsTrigger>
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
              <div className="grid gap-2">
                <Label htmlFor="currencyCode">Currency Code</Label>
                <Input 
                  id="currencyCode" 
                  value={financeData.currencyCode} 
                  onChange={(e) => setFinanceData({...financeData, currencyCode: e.target.value})} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="currencySymbol">Currency Symbol</Label>
                <Input 
                  id="currencySymbol" 
                  value={financeData.currencySymbol} 
                  onChange={(e) => setFinanceData({...financeData, currencySymbol: e.target.value})} 
                />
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
