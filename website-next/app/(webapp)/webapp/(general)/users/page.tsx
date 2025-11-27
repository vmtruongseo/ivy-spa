import { getUsersWithRoles } from "@/actions/rbac"
import { UserRoleManager } from "./UserRoleManager"

export const metadata = {
  title: 'User Management | IVY Admin',
};

export default async function UsersPage() {
  const { users, availableRoles } = await getUsersWithRoles()

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">
            Manage users and assign their roles.
          </p>
        </div>
      </div>

      <UserRoleManager 
        initialUsers={users} 
        availableRoles={availableRoles} 
      />
    </div>
  )
}
