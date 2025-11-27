'use server'

import { getPayloadClient } from "@/lib/payload"
import { auth } from "@/auth"
import { revalidatePath } from "next/cache"

export async function updateUserPreferences(data: { dateFormat: 'normal' | 'human', language: 'en' | 'vi' }) {
  const session = await auth()
  
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" }
  }

  try {
    const payload = await getPayloadClient()
    
    await payload.update({
      collection: 'users',
      id: session.user.id,
      data: {
        preferences: {
          dateFormat: data.dateFormat,
          language: data.language,
        }
      }
    })

    revalidatePath('/webapp/preferences')
    return { success: true }
  } catch (error) {
    console.error("Error updating preferences:", error)
    return { success: false, error: "Failed to update preferences" }
  }
}
