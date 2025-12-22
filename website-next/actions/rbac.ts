'use server'

import { getPayloadClient } from "@/lib/payload"
import { auth } from "@/auth"
import { PERMISSION_GROUPS } from "@/modules/core/access/registry"
import { revalidatePath } from "next/cache"

export async function getRBACData() {
  const session = await auth()

  // Basic auth check
  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  const payload = await getPayloadClient()

  const roles = await payload.find({
    collection: 'roles',
    limit: 100,
    sort: 'name',
  })

  // Serialize for client component
  const serializedRoles = roles.docs.map(role => ({
    id: role.id,
    name: role.name,
    slug: role.slug,
    permissions: (role.permissions as string[]) || [],
    isSystem: role.isSystem || false,
    description: role.description
  }))

  return {
    roles: serializedRoles,
    permissionGroups: PERMISSION_GROUPS
  }
}

export async function updateRolePermissions(roleId: string, permissions: string[]) {
  const session = await auth()

  if (!session?.user) {
    return { success: false, error: "Unauthorized" }
  }

  const payload = await getPayloadClient()

  try {
    await payload.update({
      collection: 'roles',
      id: roleId,
      data: {
        permissions,
      },
    })
    revalidatePath('/webapp/settings/roles')
    return { success: true }
  } catch (error) {
    console.error('Failed to update role:', error)
    return { success: false, error: 'Failed to update role' }
  }
}

export async function getUsersWithRoles() {
  const session = await auth()

  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  const payload = await getPayloadClient()

  const users = await payload.find({
    collection: 'users',
    limit: 100,
    sort: '-createdAt',
    depth: 1, // Populate roles
  })

  const roles = await payload.find({
    collection: 'roles',
    limit: 100,
    sort: 'name',
  })

  const serializedUsers = users.docs.map(user => ({
    id: user.id,
    email: user.email,
    name: user.name || 'Unknown',
    roles: Array.isArray(user.roles)
      ? user.roles.map(r => (typeof r === 'object' ? r : { id: r, name: 'Unknown' }))
      : [],
    createdAt: user.createdAt,
  }))

  const serializedRoles = roles.docs.map(role => ({
    id: role.id,
    name: role.name,
    slug: role.slug,
  }))

  return {
    users: serializedUsers,
    availableRoles: serializedRoles
  }
}

export async function updateUserRoles(userId: string, roleIds: string[]) {
  const session = await auth()

  if (!session?.user) {
    return { success: false, error: "Unauthorized" }
  }

  const payload = await getPayloadClient()

  try {
    await payload.update({
      collection: 'users',
      id: userId,
      data: {
        roles: roleIds,
      },
    })
    revalidatePath('/webapp/settings/users')
    return { success: true }
  } catch (error) {
    console.error('Failed to update user roles:', error)
    return { success: false, error: 'Failed to update user roles' }
  }
}

export async function bulkDeleteUsers(userIds: string[]) {
  const session = await auth()

  if (!session?.user) {
    return { success: false, error: "Unauthorized" }
  }

  const payload = await getPayloadClient()

  try {
    await payload.delete({
      collection: 'users',
      where: {
        id: {
          in: userIds
        }
      }
    })

    revalidatePath('/webapp/users')
    return { success: true, count: userIds.length }
  } catch (error) {
    console.error('Failed to bulk delete users:', error)
    return { success: false, error: 'Failed to delete users' }
  }
}

export async function bulkUpdateUserRoles(userIds: string[], roleIds: string[]) {
  const session = await auth()

  if (!session?.user) {
    return { success: false, error: "Unauthorized" }
  }

  const payload = await getPayloadClient()

  try {
    const promises = userIds.map(id =>
      payload.update({
        collection: 'users',
        id,
        data: {
          roles: roleIds
        }
      })
    )

    await Promise.all(promises)

    revalidatePath('/webapp/users')
    return { success: true, count: userIds.length }
  } catch (error) {
    console.error('Failed to bulk update user roles:', error)
    return { success: false, error: 'Failed to bulk update user roles' }
  }
}
