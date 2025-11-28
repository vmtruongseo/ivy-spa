'use client'

import React, { useState } from "react"
import { updateRolePermissions } from "@/actions/rbac"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

interface Role {
  id: string
  name: string
  slug: string
  permissions: string[]
  isSystem?: boolean
}

interface PermissionGroup {
  label: string
  module: string
  permissions: string[]
}

interface RoleMatrixProps {
  initialRoles: Role[]
  permissionGroups: PermissionGroup[]
}

export function RoleMatrix({ initialRoles, permissionGroups }: RoleMatrixProps) {
  const [roles, setRoles] = useState(initialRoles)
  const [loading, setLoading] = useState<string | null>(null) // roleId being updated

  const handleToggle = async (roleId: string, permission: string, checked: boolean) => {
    // Optimistic update
    const roleIndex = roles.findIndex(r => r.id === roleId)
    if (roleIndex === -1) return

    const currentPermissions = roles[roleIndex].permissions
    const newPermissions = checked
      ? [...currentPermissions, permission]
      : currentPermissions.filter(p => p !== permission)

    const newRoles = [...roles]
    newRoles[roleIndex] = { ...newRoles[roleIndex], permissions: newPermissions }
    setRoles(newRoles)

    // API Call
    setLoading(roleId)
    const result = await updateRolePermissions(roleId, newPermissions)
    setLoading(null)

    if (!result.success) {
      toast.error("Failed to update permissions")
      // Revert
      setRoles(roles)
    } else {
      toast.success("Permissions updated")
    }
  }

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[300px]">Permission</TableHead>
            {roles.map(role => (
              <TableHead key={role.id} className="text-center min-w-[100px]">
                <div className="flex flex-col items-center gap-1">
                  <span>{role.name}</span>
                  {role.isSystem && <Badge variant="secondary" className="text-[10px]">System</Badge>}
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {permissionGroups.map(group => (
            <React.Fragment key={group.module}>
              <TableRow className="bg-muted/50">
                <TableCell colSpan={roles.length + 1} className="font-semibold">
                  {group.label}
                </TableCell>
              </TableRow>
              {group.permissions.map(permission => (
                <TableRow key={permission}>
                  <TableCell className="font-medium text-sm text-muted-foreground pl-6">
                    {permission}
                  </TableCell>
                  {roles.map(role => {
                    const isChecked = role.permissions.includes(permission)
                    const isSuperAdmin = role.slug === 'super-manager' || role.slug === 'super-admin'
                    
                    return (
                      <TableCell key={`${role.id}-${permission}`} className="text-center">
                        <div className="flex justify-center">
                          <Checkbox 
                            checked={isChecked || isSuperAdmin}
                            disabled={isSuperAdmin || loading === role.id}
                            onCheckedChange={(checked) => 
                              handleToggle(role.id, permission, checked as boolean)
                            }
                          />
                        </div>
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
