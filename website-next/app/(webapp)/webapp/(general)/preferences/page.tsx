import { getPayloadClient } from "@/lib/payload"
import { headers } from "next/headers"
import { PreferencesForm } from "@/components/webapp/PreferencesForm"

export const metadata = {
  title: 'Preferences | IVY Spa',
};

export default async function PreferencesPage() {
  const payload = await getPayloadClient()
  const headersList = await headers()
  const { user } = await payload.auth({ headers: headersList })

  if (!user) {
    return <div>Please log in to view preferences.</div>
  }

  return (
    <div className="h-full p-6 flex flex-col bg-ivy-body-bg overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ivy-ink font-playfair mb-2">Preferences</h1>
        <p className="text-gray-500 font-futura">Manage your personal settings and display options.</p>
      </div>

      <PreferencesForm initialPreferences={user.preferences} />
    </div>
  )
}
