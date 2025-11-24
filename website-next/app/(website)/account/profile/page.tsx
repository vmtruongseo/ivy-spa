import { Metadata } from "next"
import { auth } from "@/auth"
import { getPayloadClient } from "@/lib/payload"
import { ProfileForm } from "@/components/account/ProfileForm"

export const metadata: Metadata = {
  title: "My Profile - IVY Beauty & Spa",
}

export default async function ProfilePage() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return null
  }

  const payload = await getPayloadClient()
  const user = await payload.findByID({
    collection: 'users',
    id: session.user.id,
  })

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-playfair font-bold text-ivy-text mb-6">Profile Details</h2>
      
      <ProfileForm user={{
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      }} />
    </div>
  )
}
