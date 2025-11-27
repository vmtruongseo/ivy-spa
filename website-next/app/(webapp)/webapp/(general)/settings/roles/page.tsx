import { getRBACData } from "@/actions/rbac"
import { RoleMatrix } from "./RoleMatrix"

export default async function RolesPage() {
  const { roles, permissionGroups } = await getRBACData()

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Role Permissions</h1>
          <p className="text-muted-foreground">
            Manage access control for different roles across the system.
          </p>
        </div>
      </div>

      <RoleMatrix 
        initialRoles={roles} 
        permissionGroups={permissionGroups} 
      />
    </div>
  )
}
