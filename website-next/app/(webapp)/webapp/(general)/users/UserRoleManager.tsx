'use client'

import { useState, useEffect } from "react"
import { updateUserRoles, bulkDeleteUsers, bulkUpdateUserRoles } from "@/actions/rbac"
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
import { Loader2, Pencil, Search, Trash2, Users, Eye, CheckCircle2, XCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { BulkAssignmentDialog } from "@/components/admin/BulkAssignmentDialog"
import { useRouter } from "next/navigation"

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
  loginAttempts?: number
  _status?: string
}

interface UserRoleManagerProps {
  initialUsers: User[]
  availableRoles: Role[]
}

export function UserRoleManager({ initialUsers, availableRoles }: UserRoleManagerProps) {
  const router = useRouter()
  const [users, setUsers] = useState(initialUsers)
  const [searchQuery, setSearchQuery] = useState("")

  // Individual Edit State
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [selectedUserRoleIds, setSelectedUserRoleIds] = useState<string[]>([])
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  // Bulk Action State
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set())
  const [isBulkAssignOpen, setIsBulkAssignOpen] = useState(false)
  const [isBulkLoading, setIsBulkLoading] = useState(false)

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Update local users when initialUsers changes (e.g. after server revalidate)
  useEffect(() => {
    setUsers(initialUsers)
  }, [initialUsers])

  // Keyboard escape to clear selection
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedUserIds.size > 0) {
        setSelectedUserIds(new Set());
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedUserIds.size]);

  const handleEditClick = (user: User) => {
    setSelectedUser(user)
    setSelectedUserRoleIds(user.roles.map((r: any) => r.id))
    setIsEditOpen(true)
  }

  const handleRoleToggle = (roleId: string, checked: boolean) => {
    if (checked) {
      setSelectedUserRoleIds([...selectedUserRoleIds, roleId])
    } else {
      setSelectedUserRoleIds(selectedUserRoleIds.filter(id => id !== roleId))
    }
  }

  const handleSaveIndividual = async () => {
    if (!selectedUser) return

    setSaving(true)
    const result = await updateUserRoles(selectedUser.id, selectedUserRoleIds)
    setSaving(false)

    if (result.success) {
      toast.success("User roles updated")
      setIsEditOpen(false)
      // Optimistic update
      setUsers(users.map(u => {
        if (u.id === selectedUser.id) {
          const newRoles = availableRoles.filter(r => selectedUserRoleIds.includes(r.id))
          return { ...u, roles: newRoles }
        }
        return u
      }))
    } else {
      toast.error("Failed to update roles")
    }
  }

  // --- Bulk Actions ---

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUserIds(new Set(filteredUsers.map(u => u.id)))
    } else {
      setSelectedUserIds(new Set())
    }
  }

  const handleSelectOne = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedUserIds)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedUserIds(newSelected)
  }

  const handleBulkDelete = async () => {
    if (selectedUserIds.size === 0) return
    if (!confirm(`Are you sure you want to delete ${selectedUserIds.size} users? This action cannot be undone.`)) return

    setIsBulkLoading(true)
    const result = await bulkDeleteUsers(Array.from(selectedUserIds))
    setIsBulkLoading(false)

    if (result.success) {
      toast.success(`Deleted ${result.count} users`)
      setSelectedUserIds(new Set())
      // Optimistic remove
      setUsers(users.filter(u => !selectedUserIds.has(u.id)))
      router.refresh()
    } else {
      toast.error("Failed to delete users")
    }
  }

  const handleBulkAssignConfirm = async (roleIds: string[]) => {
    setIsBulkLoading(true)
    const result = await bulkUpdateUserRoles(Array.from(selectedUserIds), roleIds)
    setIsBulkLoading(false)

    if (result.success) {
      toast.success(`Updated roles for ${result.count} users`)
      setIsBulkAssignOpen(false)
      setSelectedUserIds(new Set())
      router.refresh()
    } else {
      toast.error("Failed to bulk update roles")
    }
  }



  // Map roles to Option format for BulkAssignmentDialog
  const roleOptions = availableRoles.map(r => ({ id: r.id, label: r.name }))

  return (
    <div className="space-y-4">
      <BulkAssignmentDialog
        isOpen={isBulkAssignOpen}
        onClose={() => setIsBulkAssignOpen(false)}
        onConfirm={handleBulkAssignConfirm}
        title="Assign Roles to Users"
        description={`Select roles to assign to the selected ${selectedUserIds.size} users. This will overwrite existing roles.`}
        options={roleOptions}
        isLoading={isBulkLoading}
      />

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="relative w-full sm:w-[300px]">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedUserIds.size > 0 && (
        <div className="flex items-center justify-between bg-ivy-primary/10 p-4 rounded-lg border border-ivy-primary/20 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <span className="font-medium text-ivy-primary">{selectedUserIds.size} selected</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedUserIds(new Set())}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Clear selection
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsBulkAssignOpen(true)}
              disabled={isBulkLoading}
            >
              <Users className="w-4 h-4 mr-2" />
              Assign Roles
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              disabled={isBulkLoading}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>
      )}

      <div className="border rounded-md bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">
                <Checkbox
                  checked={filteredUsers.length > 0 && selectedUserIds.size === filteredUsers.length}
                  onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map(user => (
                <TableRow key={user.id} className={selectedUserIds.has(user.id) ? 'bg-ivy-primary/5' : ''}>
                  <TableCell>
                    <Checkbox
                      checked={selectedUserIds.has(user.id)}
                      onCheckedChange={(checked) => handleSelectOne(user.id, checked as boolean)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    {user.loginAttempts && user.loginAttempts > 100 ? (
                      <Badge variant="destructive" className="gap-1">
                        <XCircle className="w-3 h-3" /> Disabled
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="gap-1 text-green-600 border-green-200 bg-green-50">
                        <CheckCircle2 className="w-3 h-3" /> Active
                      </Badge>
                    )}
                  </TableCell>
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
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => window.open(`/webapp/staff/${user.id}`, '_blank')}>
                        <Eye className="h-4 w-4 mr-1" />
                        Profile
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleEditClick(user)}>
                        <Pencil className="h-4 w-4 mr-1" />
                        Roles
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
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
                  checked={selectedUserRoleIds.includes(role.id)}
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
            <Button variant="outline" onClick={() => setIsEditOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSaveIndividual} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
