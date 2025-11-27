'use client'

import { useState } from "react"
import { updateUserRoles } from "@/actions/rbac"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Pencil } from "lucide-react"

interface Role {
  id: string
  name: string
  slug: string
}

interface User {
  id: string
  email: string
  name: string
  roles: any[]
  createdAt: string
}

interface UserRoleManagerProps {
  initialUsers: User[]
  availableRoles: Role[]
}

export function UserRoleManager({ initialUsers, availableRoles }: UserRoleManagerProps) {
  const [users, setUsers] = useState(initialUsers)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleEditClick = (user: User) => {
    setSelectedUser(user)
    setSelectedRoleIds(user.roles.map((r: any) => r.id))
    setIsDialogOpen(true)
  }

  const handleRoleToggle = (roleId: string, checked: boolean) => {
    if (checked) {
      setSelectedRoleIds([...selectedRoleIds, roleId])
    } else {
      setSelectedRoleIds(selectedRoleIds.filter(id => id !== roleId))
    }
  }

  const handleSave = async () => {
    if (!selectedUser) return

    setSaving(true)
    const result = await updateUserRoles(selectedUser.id, selectedRoleIds)
    setSaving(false)

    if (result.success) {
      toast.success("User roles updated")
      setIsDialogOpen(false)
      
      // Update local state
      const updatedUsers = users.map(u => {
        if (u.id === selectedUser.id) {
          const newRoles = availableRoles.filter(r => selectedRoleIds.includes(r.id))
          return { ...u, roles: newRoles }
        }
        return u
      })
      setUsers(updatedUsers)
    } else {
      toast.error("Failed to update roles")
    }
  }

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Roles</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map(user => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {user.roles.length > 0 ? (
                    user.roles.map((role: any) => (
                      <Badge key={role.id} variant="secondary">
                        {role.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-muted-foreground text-sm italic">No roles</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm" onClick={() => handleEditClick(user)}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit Roles
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Roles for {selectedUser?.name}</DialogTitle>
            <DialogDescription>
              Select the roles to assign to this user.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            {availableRoles.map(role => (
              <div key={role.id} className="flex items-center space-x-2">
                <Checkbox 
                  id={`role-${role.id}`}
                  checked={selectedRoleIds.includes(role.id)}
                  onCheckedChange={(checked) => handleRoleToggle(role.id, checked as boolean)}
                />
                <Label htmlFor={`role-${role.id}`} className="flex flex-col">
                  <span className="font-medium">{role.name}</span>
                  <span className="text-xs text-muted-foreground">{role.slug}</span>
                </Label>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
