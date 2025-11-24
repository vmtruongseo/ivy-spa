'use server'

import { getPayloadClient } from "@/lib/payload"

export async function registerUser(prevState: any, formData: FormData) {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const confirmPassword = formData.get("confirmPassword") as string

  if (!name || !email || !password) {
    return { error: "Please fill in all fields" }
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match" }
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" }
  }

  try {
    const payload = await getPayloadClient()
    
    // Check if user exists
    const existingUsers = await payload.find({
      collection: 'users',
      where: {
        email: {
          equals: email,
        },
      },
    })

    if (existingUsers.totalDocs > 0) {
      return { error: "Email already registered" }
    }

    await payload.create({
      collection: 'users',
      data: {
        email,
        password,
        name,
        roles: ['customer'],
      },
    })

    return { success: true }
  } catch (error) {
    console.error("Registration error:", error)
    return { error: "Failed to create account. Please try again." }
  }
}

export async function updateProfile(prevState: any, formData: FormData) {
  const name = formData.get("name") as string
  const phone = formData.get("phone") as string
  const userId = formData.get("userId") as string

  if (!userId) {
    return { error: "User ID is required" }
  }

  try {
    const payload = await getPayloadClient()
    
    await payload.update({
      collection: 'users',
      id: userId,
      data: {
        name,
        phone,
      },
    })

    return { success: true }
  } catch (error) {
    console.error("Profile update error:", error)
    return { error: "Failed to update profile" }
  }
}
