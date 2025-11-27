import { getPayloadClient } from '@/lib/payload'
import { ModuleSettings } from '@/components/admin/ModuleSettings'
import { auth } from "@/auth"
import { redirect } from "next/navigation"

export const metadata = {
  title: 'Module Configuration | IVY Admin',
};

export default async function ModulesPage() {
  const session = await auth()
  const roles = (session?.user?.roles as string[]) || []
  
  if (!roles.includes('admin') && !roles.includes('super-admin')) {
    redirect('/webapp/dashboard')
  }

  const payload = await getPayloadClient()
  
  const moduleConfig = await payload.findGlobal({
    slug: 'module-config',
  })

  const clinicalSettings = await payload.findGlobal({
    slug: 'clinical-settings',
  })

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-playfair font-bold text-gray-800">Module Management</h2>
          <p className="text-gray-500">Configure and manage system modules</p>
        </div>
      </div>
      <ModuleSettings 
        moduleConfig={moduleConfig}
        clinicalSettings={clinicalSettings}
      />
    </div>
  )
}
