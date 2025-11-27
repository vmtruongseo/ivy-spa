import { getPayload } from 'payload'
import config from '../../payload.config'
import defaultRoles from '../modules/core/access/default-roles.json'

async function seedRoles() {
  const payload = await getPayload({ config })

  console.log('🌱 Starting Role Seeding...')

  const roleMap = new Map<string, string>() // slug -> id

  // 1. Create/Update Roles
  for (const roleDef of defaultRoles) {
    try {
      const existingRoles = await payload.find({
        collection: 'roles',
        where: {
          slug: {
            equals: roleDef.slug,
          },
        },
      })

      let roleId: string

      if (existingRoles.totalDocs > 0) {
        const existingRole = existingRoles.docs[0]
        roleId = existingRole.id as string
        console.log(`🔄 Updating role: ${roleDef.name}`)
        
        await payload.update({
          collection: 'roles',
          id: roleId,
          data: {
            permissions: roleDef.permissions,
            isSystem: roleDef.isSystem,
            name: roleDef.name, // Ensure name is up to date
          },
        })
      } else {
        console.log(`✨ Creating role: ${roleDef.name}`)
        const newRole = await payload.create({
          collection: 'roles',
          data: {
            name: roleDef.name,
            slug: roleDef.slug,
            permissions: roleDef.permissions,
            isSystem: roleDef.isSystem,
          },
        })
        roleId = newRole.id as string
      }
      
      roleMap.set(roleDef.slug, roleId)

    } catch (error) {
      console.error(`❌ Error processing role ${roleDef.name}:`, error)
    }
  }

  // 2. Assign Super Manager to Admin
  // We'll look for common admin emails or the first user
  const adminEmails = ['admin@ivyspa.com', 'admin@example.com', 'dev@ivyspa.com']
  
  // We must use raw MongoDB access because existing users have string roles (e.g. "admin")
  // which causes Payload/Mongoose to crash when casting to ObjectId (Relationship)
  const mongoose = payload.db // Access the database adapter
  // @ts-ignore - accessing raw mongoose connection
  const usersCollection = mongoose.connection.collection('users')

  const superManagerId = roleMap.get('super-manager')

  if (superManagerId) {
    for (const email of adminEmails) {
      console.log(`🔍 Checking for user: ${email}`)
      const user = await usersCollection.findOne({ email })

      if (user) {
        console.log(`👑 Assigning Super Manager role to ${email} (Raw Update)`)
        
        // Update directly in MongoDB to bypass schema validation errors
        await usersCollection.updateOne(
          { _id: user._id },
          { 
            $set: { 
              roles: [superManagerId] // Store as string ID, Payload will handle casting on next read
            } 
          }
        )
        console.log(`✅ Updated ${email}`)
      }
    }

    // Optional: Clear invalid roles from other users to prevent crashes
    console.log('🧹 Cleaning up invalid role data for other users...')
    await usersCollection.updateMany(
      { 
        roles: { $type: 'string' } // Find where roles is a string (old format)
      },
      { 
        $set: { roles: [] } 
      }
    )
     await usersCollection.updateMany(
      { 
        roles: { $elemMatch: { $type: 'string' } } // Find where roles array contains strings
      },
      { 
        $set: { roles: [] } 
      }
    )
  }

  console.log('✅ Role Seeding Complete!')
  process.exit(0)
}

seedRoles().catch((err) => {
  console.error('❌ Fatal Error:', err)
  process.exit(1)
})
