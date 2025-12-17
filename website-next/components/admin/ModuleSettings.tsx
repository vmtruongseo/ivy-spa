'use client'

import { useState } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  updateClinicalSettings, 
  updateModuleConfig,
  updateHrSettings,
  updateInventorySettings,
  updateMarketingSettings,
  updateCommissionSettings,
  updateTipSettings
} from '@/actions/settings'
import { toast } from 'sonner'
import { Layers, Activity, ShoppingCart, Users, Megaphone, Package, Banknote, Coins } from 'lucide-react'

export function ModuleSettings({ 
  moduleConfig,
  clinicalSettings,
  hrSettings,
  inventorySettings,
  marketingSettings,
  commissionSettings,
  tipSettings
}: { 
  moduleConfig: any,
  clinicalSettings: any,
  hrSettings: any,
  inventorySettings: any,
  marketingSettings: any,
  commissionSettings: any,
  tipSettings: any
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentModule = searchParams.get('module') || 'core'
  const [isSaving, setIsSaving] = useState(false)

  const handleModuleChange = (value: string) => {
    const params = new URLSearchParams(searchParams)
    params.set('module', value)
    router.push(`${pathname}?${params.toString()}`)
  }

  // Module Config State
  const [moduleData, setModuleData] = useState({
    enableHr: moduleConfig?.enableHr ?? true,
    enableInventory: moduleConfig?.enableInventory ?? true,
    enableMarketing: moduleConfig?.enableMarketing ?? true,
    enableEmr: moduleConfig?.enableEmr ?? true,
    enableAi: moduleConfig?.enableAi ?? false,
    enableNFC: moduleConfig?.enableNFC ?? false,
    enableAnalytics: moduleConfig?.enableAnalytics ?? false,
    enableIntegrations: moduleConfig?.enableIntegrations ?? false,
    facilityType: moduleConfig?.facilityType || 'spa',
  })

  // Clinical Settings State
  const [clinicalData, setClinicalData] = useState({
    enableRecordLocking: clinicalSettings?.emrCompliance?.enableRecordLocking ?? true,
    lockAfterHours: clinicalSettings?.emrCompliance?.lockAfterHours || 24,
    enableTherapistSignature: clinicalSettings?.emrCompliance?.enableTherapistSignature ?? false,
  })

  // HR Settings State
  const [hrData, setHrData] = useState({
    standardWorkHours: hrSettings?.attendance?.standardWorkHours || 8,
    allowRemoteCheckin: hrSettings?.attendance?.allowRemoteCheckin ?? false,
    checkinGracePeriod: hrSettings?.attendance?.checkinGracePeriod || 15,
    overtimeMultiplier: hrSettings?.payroll?.overtimeMultiplier || 1.5,
    payPeriod: hrSettings?.payroll?.payPeriod || 'monthly',
    currency: hrSettings?.payroll?.currency || 'VND',
    requireApprovalForLeave: hrSettings?.leaveManagement?.requireApprovalForLeave ?? true,
    annualLeaveDays: hrSettings?.leaveManagement?.annualLeaveDays || 12,
  })

  // Inventory Settings State
  const [inventoryData, setInventoryData] = useState({
    lowStockThreshold: inventorySettings?.stockManagement?.lowStockThreshold || 10,
    enableAutoReorder: inventorySettings?.stockManagement?.enableAutoReorder ?? true,
    stockValuationMethod: inventorySettings?.stockManagement?.stockValuationMethod || 'fifo',
    defaultTaxRate: inventorySettings?.purchasing?.defaultTaxRate || 10,
    requirePOApproval: inventorySettings?.purchasing?.requirePOApproval ?? true,
  })

  // Marketing Settings State
  const [marketingData, setMarketingData] = useState({
    enableLoyaltyProgram: marketingSettings?.loyaltyProgram?.enableLoyaltyProgram ?? true,
    pointsPerCurrencyUnit: marketingSettings?.loyaltyProgram?.pointsPerCurrencyUnit || 1,
    redemptionRate: marketingSettings?.loyaltyProgram?.redemptionRate || 1000,
    defaultEmailSender: marketingSettings?.communication?.defaultEmailSender || 'IVY Beauty & Spa',
    smsProvider: marketingSettings?.communication?.smsProvider || 'manual',
  })

  // Commission Settings State
  const [commissionData, setCommissionData] = useState({
    defaultServiceRate: commissionSettings?.defaultServiceRate || 5,
    defaultProductRate: commissionSettings?.defaultProductRate || 10,
  })

  // Tip Settings State
  const [tipData, setTipData] = useState({
    allowedRoles: tipSettings?.eligibility?.allowedRoles || ['therapist', 'senior_therapist'],
    defaultMethod: tipSettings?.distribution?.defaultMethod || 'direct',
    digitalTipFee: tipSettings?.digitalTipFee || 0,
  })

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

  const handleHrSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateHrSettings(hrData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('HR settings updated')
    } else {
      toast.error('Failed to update settings')
    }
  }

  const handleInventorySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateInventorySettings(inventoryData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('Inventory settings updated')
    } else {
      toast.error('Failed to update settings')
    }
  }

  const handleMarketingSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateMarketingSettings(marketingData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('Marketing settings updated')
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

  const handleTipSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const result = await updateTipSettings(tipData)
    setIsSaving(false)
    
    if (result.success) {
      toast.success('Tip settings updated')
    } else {
      toast.error('Failed to update settings')
    }
  }

  return (
    <div className="flex flex-col md:flex-row gap-6">
      <aside className="w-full md:w-1/5">
        <nav className="flex flex-col space-y-1">
          <Button
            variant={currentModule === 'core' ? 'secondary' : 'ghost'}
            className="justify-start"
            onClick={() => handleModuleChange('core')}
          >
            <Layers className="mr-2 h-4 w-4" />
            Core Configuration
          </Button>
          
          {moduleData.enableEmr && (
            <Button
              variant={currentModule === 'clinical' ? 'secondary' : 'ghost'}
              className="justify-start"
              onClick={() => handleModuleChange('clinical')}
            >
              <Activity className="mr-2 h-4 w-4" />
              Clinical & EMR
            </Button>
          )}

          {moduleData.enableInventory && (
            <Button
              variant={currentModule === 'inventory' ? 'secondary' : 'ghost'}
              className="justify-start"
              onClick={() => handleModuleChange('inventory')}
            >
              <Package className="mr-2 h-4 w-4" />
              Inventory
            </Button>
          )}

          {moduleData.enableHr && (
            <Button
              variant={currentModule === 'hr' ? 'secondary' : 'ghost'}
              className="justify-start"
              onClick={() => handleModuleChange('hr')}
            >
              <Users className="mr-2 h-4 w-4" />
              HR & Staff
            </Button>
          )}

          {moduleData.enableMarketing && (
            <Button
              variant={currentModule === 'marketing' ? 'secondary' : 'ghost'}
              className="justify-start"
              onClick={() => handleModuleChange('marketing')}
            >
              <Megaphone className="mr-2 h-4 w-4" />
              Marketing
            </Button>
          )}

          {moduleData.enableHr && (
            <>
              <Button
                variant={currentModule === 'commission' ? 'secondary' : 'ghost'}
                className="justify-start"
                onClick={() => handleModuleChange('commission')}
              >
                <Banknote className="mr-2 h-4 w-4" />
                Commissions
              </Button>

              <Button
                variant={currentModule === 'tips' ? 'secondary' : 'ghost'}
                className="justify-start"
                onClick={() => handleModuleChange('tips')}
              >
                <Coins className="mr-2 h-4 w-4" />
                Tips & Gratuity
              </Button>
            </>
          )}
        </nav>
      </aside>
      
      <div className="flex-1">
        {currentModule === 'core' && (
          <form onSubmit={handleModuleSubmit}>
            <Card>
              <CardHeader>
                <CardTitle>Module Configuration</CardTitle>
                <CardDescription>
                  Enable or disable specific modules for your site.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="facilityType">Facility Type</Label>
                  <select 
                    id="facilityType"
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={moduleData.facilityType}
                    onChange={(e) => setModuleData({...moduleData, facilityType: e.target.value})}
                  >
                    <option value="spa">Day Spa (Relaxation)</option>
                    <option value="medispa">Medical Spa (Clinical)</option>
                    <option value="hybrid">Hybrid (Spa + Clinic)</option>
                  </select>
                  <p className="text-sm text-muted-foreground">
                    Determines available features and terminology (e.g., "Therapist" vs "Doctor").
                  </p>
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">HR Module</Label>
                    <div className="text-sm text-muted-foreground">
                      Enable or disable the HR management module.
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableHr}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableHr: checked})}
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Inventory Module</Label>
                    <div className="text-sm text-muted-foreground">
                      Enable or disable the inventory management module.
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableInventory}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableInventory: checked})}
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Marketing Module</Label>
                    <div className="text-sm text-muted-foreground">
                      Enable or disable the marketing automation module.
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableMarketing}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableMarketing: checked})}
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">EMR Module</Label>
                    <div className="text-sm text-muted-foreground">
                      Enable or disable Electronic Medical Records (Treatment Plans, Clinical Notes).
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableEmr}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableEmr: checked})}
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">AI Features</Label>
                    <div className="text-sm text-muted-foreground">
                      Enable or disable AI-powered features.
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableAi}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableAi: checked})}
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Analytics Module</Label>
                    <div className="text-sm text-muted-foreground">
                      Enable or disable the analytics and reporting module.
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableAnalytics}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableAnalytics: checked})}
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Integrations</Label>
                    <div className="text-sm text-muted-foreground">
                      Enable or disable third-party integrations.
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableIntegrations}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableIntegrations: checked})}
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">NFC Module</Label>
                    <div className="text-sm text-muted-foreground">
                      Enable or disable NFC features (POS, Check-in, Wallet).
                    </div>
                  </div>
                  <Switch 
                    checked={moduleData.enableNFC}
                    onCheckedChange={(checked) => setModuleData({...moduleData, enableNFC: checked})}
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
        )}

        {currentModule === 'clinical' && (
          <form onSubmit={handleClinicalSubmit}>
            <Card>
              <CardHeader>
                <CardTitle>Clinical & EMR Settings</CardTitle>
                <CardDescription>
                  Configure settings related to clinical operations and EMR compliance.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Enable Record Locking</Label>
                    <div className="text-sm text-muted-foreground">
                      Prevent edits to records after they are locked.
                    </div>
                  </div>
                  <Switch 
                    checked={clinicalData.enableRecordLocking}
                    onCheckedChange={(checked) => setClinicalData({...clinicalData, enableRecordLocking: checked})}
                  />
                </div>

                {clinicalData.enableRecordLocking && (
                  <div className="grid gap-2 pt-4">
                    <Label htmlFor="lockAfterHours">Lock After (Hours)</Label>
                    <Input 
                      id="lockAfterHours" 
                      type="number"
                      value={clinicalData.lockAfterHours} 
                      onChange={(e) => setClinicalData({...clinicalData, lockAfterHours: Number(e.target.value)})} 
                    />
                  </div>
                )}

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Therapist Signature</Label>
                    <div className="text-sm text-muted-foreground">
                      Require therapist signature on notes and documents.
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
        )}

        {currentModule === 'inventory' && (
          <form onSubmit={handleInventorySubmit}>
            <Card>
              <CardHeader>
                <CardTitle>Inventory Settings</CardTitle>
                <CardDescription>
                  Configure inventory thresholds and defaults.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
                  <Input 
                    id="lowStockThreshold" 
                    type="number"
                    value={inventoryData.lowStockThreshold} 
                    onChange={(e) => setInventoryData({...inventoryData, lowStockThreshold: Number(e.target.value)})} 
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Auto-Reorder Suggestions</Label>
                    <div className="text-sm text-muted-foreground">
                      Automatically suggest reorders when stock is low.
                    </div>
                  </div>
                  <Switch 
                    checked={inventoryData.enableAutoReorder}
                    onCheckedChange={(checked) => setInventoryData({...inventoryData, enableAutoReorder: checked})}
                  />
                </div>

                <div className="grid gap-2 pt-4">
                  <Label htmlFor="stockValuationMethod">Stock Valuation Method</Label>
                  <select 
                    id="stockValuationMethod"
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={inventoryData.stockValuationMethod}
                    onChange={(e) => setInventoryData({...inventoryData, stockValuationMethod: e.target.value})}
                  >
                    <option value="fifo">FIFO (First In, First Out)</option>
                    <option value="lifo">LIFO (Last In, First Out)</option>
                    <option value="weighted-average">Weighted Average</option>
                  </select>
                </div>

                <div className="grid gap-2 pt-4">
                  <Label htmlFor="defaultTaxRate">Default Tax Rate (%)</Label>
                  <Input 
                    id="defaultTaxRate" 
                    type="number"
                    value={inventoryData.defaultTaxRate} 
                    onChange={(e) => setInventoryData({...inventoryData, defaultTaxRate: Number(e.target.value)})} 
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Require PO Approval</Label>
                    <div className="text-sm text-muted-foreground">
                      Require manager approval for Purchase Orders.
                    </div>
                  </div>
                  <Switch 
                    checked={inventoryData.requirePOApproval}
                    onCheckedChange={(checked) => setInventoryData({...inventoryData, requirePOApproval: checked})}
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
        )}

        {currentModule === 'hr' && (
          <form onSubmit={handleHrSubmit}>
            <Card>
              <CardHeader>
                <CardTitle>HR & Staff Settings</CardTitle>
                <CardDescription>
                  Configure shifts, leave types, and payroll defaults.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="standardWorkHours">Standard Work Hours</Label>
                  <Input 
                    id="standardWorkHours" 
                    type="number"
                    value={hrData.standardWorkHours} 
                    onChange={(e) => setHrData({...hrData, standardWorkHours: Number(e.target.value)})} 
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Allow Remote Check-in</Label>
                    <div className="text-sm text-muted-foreground">
                      Allow staff to check in from outside the facility.
                    </div>
                  </div>
                  <Switch 
                    checked={hrData.allowRemoteCheckin}
                    onCheckedChange={(checked) => setHrData({...hrData, allowRemoteCheckin: checked})}
                  />
                </div>

                <div className="grid gap-2 pt-4">
                  <Label htmlFor="checkinGracePeriod">Check-in Grace Period (Minutes)</Label>
                  <Input 
                    id="checkinGracePeriod" 
                    type="number"
                    value={hrData.checkinGracePeriod} 
                    onChange={(e) => setHrData({...hrData, checkinGracePeriod: Number(e.target.value)})} 
                  />
                </div>

                <div className="grid gap-2 pt-4">
                  <Label htmlFor="overtimeMultiplier">Overtime Multiplier</Label>
                  <Input 
                    id="overtimeMultiplier" 
                    type="number"
                    step="0.1"
                    value={hrData.overtimeMultiplier} 
                    onChange={(e) => setHrData({...hrData, overtimeMultiplier: Number(e.target.value)})} 
                  />
                </div>

                <div className="grid gap-2 pt-4">
                  <Label htmlFor="payPeriod">Pay Period</Label>
                  <select 
                    id="payPeriod"
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={hrData.payPeriod}
                    onChange={(e) => setHrData({...hrData, payPeriod: e.target.value})}
                  >
                    <option value="weekly">Weekly</option>
                    <option value="bi-weekly">Bi-Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Require Leave Approval</Label>
                    <div className="text-sm text-muted-foreground">
                      Require manager approval for leave requests.
                    </div>
                  </div>
                  <Switch 
                    checked={hrData.requireApprovalForLeave}
                    onCheckedChange={(checked) => setHrData({...hrData, requireApprovalForLeave: checked})}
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
        )}

        {currentModule === 'marketing' && (
          <form onSubmit={handleMarketingSubmit}>
            <Card>
              <CardHeader>
                <CardTitle>Marketing Settings</CardTitle>
                <CardDescription>
                  Configure campaign defaults and integrations.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2 pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Enable Loyalty Program</Label>
                    <div className="text-sm text-muted-foreground">
                      Allow customers to earn points for purchases.
                    </div>
                  </div>
                  <Switch 
                    checked={marketingData.enableLoyaltyProgram}
                    onCheckedChange={(checked) => setMarketingData({...marketingData, enableLoyaltyProgram: checked})}
                  />
                </div>

                {marketingData.enableLoyaltyProgram && (
                  <>
                    <div className="grid gap-2 pt-4">
                      <Label htmlFor="pointsPerCurrencyUnit">Points per 1000 VND</Label>
                      <Input 
                        id="pointsPerCurrencyUnit" 
                        type="number"
                        value={marketingData.pointsPerCurrencyUnit} 
                        onChange={(e) => setMarketingData({...marketingData, pointsPerCurrencyUnit: Number(e.target.value)})} 
                      />
                    </div>

                    <div className="grid gap-2 pt-4">
                      <Label htmlFor="redemptionRate">Redemption Value (VND per Point)</Label>
                      <Input 
                        id="redemptionRate" 
                        type="number"
                        value={marketingData.redemptionRate} 
                        onChange={(e) => setMarketingData({...marketingData, redemptionRate: Number(e.target.value)})} 
                      />
                    </div>
                  </>
                )}

                <div className="grid gap-2 pt-4">
                  <Label htmlFor="defaultEmailSender">Default Email Sender</Label>
                  <Input 
                    id="defaultEmailSender" 
                    type="text"
                    value={marketingData.defaultEmailSender} 
                    onChange={(e) => setMarketingData({...marketingData, defaultEmailSender: e.target.value})} 
                  />
                </div>

                <div className="grid gap-2 pt-4">
                  <Label htmlFor="smsProvider">SMS Provider</Label>
                  <select 
                    id="smsProvider"
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={marketingData.smsProvider}
                    onChange={(e) => setMarketingData({...marketingData, smsProvider: e.target.value})}
                  >
                    <option value="manual">Manual (Log Only)</option>
                    <option value="twilio">Twilio</option>
                    <option value="vnpt">VNPT</option>
                    <option value="viettel">Viettel</option>
                  </select>
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardFooter>
            </Card>
          </form>
        )}

        {currentModule === 'commission' && (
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
                  <Input 
                    id="defaultServiceRate" 
                    type="number"
                    value={commissionData.defaultServiceRate} 
                    onChange={(e) => setCommissionData({...commissionData, defaultServiceRate: Number(e.target.value)})} 
                  />
                </div>

                <div className="grid gap-2 pt-4">
                  <Label htmlFor="defaultProductRate">Default Product Commission (%)</Label>
                  <Input 
                    id="defaultProductRate" 
                    type="number"
                    value={commissionData.defaultProductRate} 
                    onChange={(e) => setCommissionData({...commissionData, defaultProductRate: Number(e.target.value)})} 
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
        )}

        {currentModule === 'tips' && (
          <form onSubmit={handleTipSubmit}>
            <Card>
              <CardHeader>
                <CardTitle>Tips & Gratuity Settings</CardTitle>
                <CardDescription>
                  Configure how tips are collected and distributed.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="defaultMethod">Default Distribution Method</Label>
                  <select 
                    id="defaultMethod"
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={tipData.defaultMethod}
                    onChange={(e) => setTipData({...tipData, defaultMethod: e.target.value})}
                  >
                    <option value="direct">Direct (100% to assigned staff)</option>
                    <option value="pool">Pool (Split equally)</option>
                  </select>
                </div>

                <div className="grid gap-2 pt-4">
                  <Label htmlFor="digitalTipFee">Digital Tip Processing Fee (%)</Label>
                  <Input 
                    id="digitalTipFee" 
                    type="number"
                    step="0.1"
                    value={tipData.digitalTipFee} 
                    onChange={(e) => setTipData({...tipData, digitalTipFee: Number(e.target.value)})} 
                  />
                  <p className="text-sm text-muted-foreground">
                    Percentage deducted from tips to cover credit card processing fees.
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardFooter>
            </Card>
          </form>
        )}
      </div>
    </div>
  )
}
