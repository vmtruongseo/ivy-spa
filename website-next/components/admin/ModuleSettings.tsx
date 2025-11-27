'use client'

import { useState } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { updateClinicalSettings, updateModuleConfig } from '@/actions/settings'
import { toast } from 'sonner'
import { Layers, Activity, ShoppingCart, Users, Megaphone, Package } from 'lucide-react'

export function ModuleSettings({ 
  moduleConfig,
  clinicalSettings
}: { 
  moduleConfig: any,
  clinicalSettings: any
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
          <Card>
            <CardHeader>
              <CardTitle>Inventory Settings</CardTitle>
              <CardDescription>
                Configure inventory thresholds and defaults.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-4 text-center text-muted-foreground">
                Inventory settings coming soon.
              </div>
            </CardContent>
          </Card>
        )}

        {currentModule === 'hr' && (
          <Card>
            <CardHeader>
              <CardTitle>HR & Staff Settings</CardTitle>
              <CardDescription>
                Configure shifts, leave types, and payroll defaults.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-4 text-center text-muted-foreground">
                HR settings coming soon.
              </div>
            </CardContent>
          </Card>
        )}

        {currentModule === 'marketing' && (
          <Card>
            <CardHeader>
              <CardTitle>Marketing Settings</CardTitle>
              <CardDescription>
                Configure campaign defaults and integrations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-4 text-center text-muted-foreground">
                Marketing settings coming soon.
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
