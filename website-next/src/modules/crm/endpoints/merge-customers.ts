import { PayloadRequest } from 'payload'

export const mergeCustomersHandler = async (req: PayloadRequest): Promise<Response> => {
  const { payload, user } = req
  
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check permissions - only admin/manager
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
    if (!req.json) {
      return Response.json({ error: 'Invalid request body' }, { status: 400 })
    }
    const body = await req.json()
    const { sourceId, targetId } = body

    if (!sourceId || !targetId) {
      return Response.json({ error: 'Missing sourceId or targetId' }, { status: 400 })
    }

    if (sourceId === targetId) {
      return Response.json({ error: 'Source and Target cannot be the same' }, { status: 400 })
    }

    // 1. Fetch both customers
    const sourceCustomer = await payload.findByID({
      collection: 'customers',
      id: sourceId,
    })

    const targetCustomer = await payload.findByID({
      collection: 'customers',
      id: targetId,
    })

    if (!sourceCustomer || !targetCustomer) {
      return Response.json({ error: 'Customer not found' }, { status: 404 })
    }

    // 2. Reassign related records
    // List of collections that reference 'customers'
    const collectionsToUpdate = [
      'bookings',
      'orders',
      'beauty-journeys',
      'reviews',
      'signed-consents',
      'treatment-records',
      'treatment-courses'
    ]

    const results: Record<string, number> = {}

    for (const slug of collectionsToUpdate) {
      try {
        // Check if collection exists in config (optional, but good for safety)
        // For now, we assume they exist.
        
        // Find all records belonging to source
        const records = await payload.find({
            collection: slug as any,
            where: {
                customer: {
                    equals: sourceId
                }
            },
            limit: 1000, // Process in batches if needed, but 1000 is reasonable for duplicates
        })

        if (records.totalDocs > 0) {
            // Update each record
            const updatePromises = records.docs.map(doc => 
                payload.update({
                    collection: slug as any,
                    id: doc.id,
                    data: {
                        customer: targetId
                    }
                })
            )
            await Promise.all(updatePromises)
            results[slug] = records.totalDocs
        } else {
            results[slug] = 0
        }
      } catch (err) {
        console.warn(`Failed to update collection ${slug}:`, err)
        // We continue, as some collections might not exist or have issues
      }
    }

    // 3. Merge Profile Data
    const updateData: any = {}
    
    if (!targetCustomer.email && sourceCustomer.email) updateData.email = sourceCustomer.email
    if (!targetCustomer.dob && sourceCustomer.dob) updateData.dob = sourceCustomer.dob
    if (!targetCustomer.address && sourceCustomer.address) updateData.address = sourceCustomer.address
    if (!targetCustomer.gender && sourceCustomer.gender) updateData.gender = sourceCustomer.gender
    
    // Merge notes
    if (sourceCustomer.notes) {
        updateData.notes = (targetCustomer.notes || '') + '\n\n[Merged from duplicate]: ' + sourceCustomer.notes
    }

    // Merge Loyalty Points
    if (sourceCustomer.loyaltyPoints) {
        updateData.loyaltyPoints = (targetCustomer.loyaltyPoints || 0) + sourceCustomer.loyaltyPoints
    }

    if (Object.keys(updateData).length > 0) {
        await payload.update({
            collection: 'customers',
            id: targetId,
            data: updateData
        })
    }

    // 4. Delete Source Customer
    await payload.delete({
        collection: 'customers',
        id: sourceId
    })

    return Response.json({ 
        success: true, 
        message: 'Customers merged successfully',
        reassigned: results,
        mergedFields: Object.keys(updateData)
    })

  } catch (error: any) {
    console.error('Merge error:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
