import { PayloadRequest } from 'payload'

export const findDuplicatesHandler = async (req: PayloadRequest): Promise<Response> => {
  const { payload, user } = req
  
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check permissions
  const roles = (user.roles as any[]) || []
  const allowedRoles = ['super-admin', 'admin', 'branch-manager', 'manager']
  
  const hasPermission = roles.some(r => {
    const roleSlug = typeof r === 'string' ? r : r.slug
    return allowedRoles.includes(roleSlug)
  })

  if (!hasPermission) {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    // Access Mongoose Model
    // @ts-ignore - accessing internal db property
    const CustomerModel = payload.db?.collections?.['customers']
    
    if (!CustomerModel) {
         return Response.json({ error: 'Database adapter does not support direct aggregation or collection not found' }, { status: 500 })
    }

    // Aggregate by phone
    const phoneDuplicates = await CustomerModel.aggregate([
        {
            $group: {
                _id: "$phone",
                count: { $sum: 1 },
                ids: { $push: "$_id" },
                names: { $push: "$fullName" }
            }
        },
        {
            $match: {
                count: { $gt: 1 }
            }
        }
    ])

    // Aggregate by email (if exists)
    const emailDuplicates = await CustomerModel.aggregate([
         {
            $match: { email: { $exists: true, $nin: [null, ""] } }
        },
        {
            $group: {
                _id: "$email",
                count: { $sum: 1 },
                ids: { $push: "$_id" },
                names: { $push: "$fullName" }
            }
        },
        {
            $match: {
                count: { $gt: 1 }
            }
        }
    ])

    return Response.json({
        byPhone: phoneDuplicates,
        byEmail: emailDuplicates
    })

  } catch (error: any) {
    console.error('Find duplicates error:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
