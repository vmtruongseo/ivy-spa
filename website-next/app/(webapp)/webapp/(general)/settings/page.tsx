import { getPayloadClient } from '@/lib/payload'
import { SettingsForm } from '@/components/admin/SettingsForm'
import { auth } from "@/auth"
import { redirect } from "next/navigation"

export const metadata = {
  title: 'System Settings | IVY Admin',
};

export default async function SettingsPage() {
  const session = await auth()
  const roles = (session?.user?.roles as string[]) || []
  
  if (!roles.includes('admin') && !roles.includes('super-admin') && !roles.includes('branch-manager')) {
    redirect('/webapp/dashboard')
  }

  const payload = await getPayloadClient()
  
  const generalSettings = await payload.findGlobal({
    slug: 'general-settings',
  })

  const notificationSettings = await payload.findGlobal({
    slug: 'notification-settings',
  })

  const financeSettings = await payload.findGlobal({
    slug: 'finance-settings',
  })

  const clinicalSettings = await payload.findGlobal({
    slug: 'clinical-settings',
  })

  const moduleConfig = await payload.findGlobal({
    slug: 'module-config',
  })

  const commissionSettings = await payload.findGlobal({
    slug: 'commission-settings',
  })

  const integrationSettings = await payload.findGlobal({
    slug: 'integration-settings',
  })

  const nfcSettings = await payload.findGlobal({
    slug: 'nfc-settings',
  })

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-playfair font-bold text-gray-800">Settings</h2>
          <p className="text-gray-500">Manage system preferences and configurations</p>
        </div>
      </div>
      <SettingsForm 
        generalSettings={generalSettings} 
        notificationSettings={notificationSettings}
        financeSettings={financeSettings}
        clinicalSettings={clinicalSettings}
        moduleConfig={moduleConfig}
        commissionSettings={commissionSettings}
        integrationSettings={integrationSettings}
        nfcSettings={nfcSettings}
      />
    </div>
  )
}
