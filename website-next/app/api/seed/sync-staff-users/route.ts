import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { auth } from '@/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    // Only allow admins to run this sync
    const isAdmin = session?.user?.roles?.includes('admin') || session?.user?.roles?.includes('super-admin')
    
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 })
    }

    const payload = await getPayloadClient()

    // 1. Fetch all Staff
    const staffQuery = await payload.find({
      collection: 'staff',
      limit: 1000, // Adjust if you have more staff
    })

    const staffList = staffQuery.docs
    const results = {
      totalStaff: staffList.length,
      usersCreated: 0,
      usersExisting: 0,
      errors: [] as string[],
      createdUsers: [] as string[]
    }

    // 2. Iterate and Sync
    for (const staff of staffList) {
      if (!staff.email) {
        results.errors.push(`Staff ${staff.name} (ID: ${staff.id}) has no email. Skipped.`)
        continue
      }

      try {
        // Check if user exists
        const userQuery = await payload.find({
          collection: 'users',
          where: {
            email: { equals: staff.email }
          },
          limit: 1
        })

        if (userQuery.docs.length > 0) {
          results.usersExisting++
          // Optional: Update user roles if needed
        } else {
          // Create new user
          // Default password: 'IvySpa@2025' (Should be changed by user later)
          // Map roles: If staff has 'Manager' in title, maybe give 'manager' role? 
          // For now, just give 'staff' role.
          
          const newUser = await payload.create({
            collection: 'users',
            data: {
              email: staff.email,
              password: 'IvySpa@2025', // Default password
              roles: ['staff'],
              name: typeof staff.name === 'string' ? staff.name : (staff.name as any)?.en || 'Staff Member',
            }
          })
          
          results.usersCreated++
          results.createdUsers.push(staff.email)
        }
      } catch (err: any) {
        console.error(`Error syncing staff ${staff.email}:`, err)
        results.errors.push(`Error syncing ${staff.email}: ${err.message}`)
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Staff-User sync completed',
      details: results
    })

  } catch (error: any) {
    console.error('Sync error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
