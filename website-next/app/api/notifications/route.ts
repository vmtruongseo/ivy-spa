import { auth } from "@/auth"
import { getPayloadClient } from "@/lib/payload"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const session = await auth()
    // Allow public access for broadcast notifications
    // if (!session?.user?.id) {
    //   return new NextResponse("Unauthorized", { status: 401 })
    // }

    const payload = await getPayloadClient()
    const userRole = session?.user?.role || 'customer'
    const userId = session?.user?.id

    let where: any = {
      targetType: {
        equals: 'broadcast',
      },
    }

    if (userId) {
      where = {
        or: [
          {
            targetType: {
              equals: 'broadcast',
            },
          },
          {
            and: [
              {
                targetType: {
                  equals: 'user',
                },
              },
              {
                targetUsers: {
                  contains: userId,
                },
              },
            ],
          },
          {
            and: [
              {
                targetType: {
                  equals: 'role',
                },
              },
              {
                targetRoles: {
                  contains: userRole,
                },
              },
            ],
          },
        ],
      }
    }

    const notifications = await payload.find({
      collection: 'notifications',
      where,
      sort: '-createdAt',
      limit: 50,
    })

    return NextResponse.json({ notifications: notifications.docs })
  } catch (error) {
    console.error("Error fetching notifications:", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
