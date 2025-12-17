'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { ControlBar } from '@/components/webapp/ControlBar'
import { Plus, Edit, Trash2, Eye, EyeOff, MessageSquareMore } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'

interface Popup {
  id: string
  name: string
  title: string
  content: string
  type: 'newsletter' | 'promotion' | 'announcement' | 'survey'
  trigger: 'page_load' | 'scroll' | 'time' | 'exit_intent'
  position: 'center' | 'top' | 'bottom' | 'left' | 'right'
  isActive: boolean
  showDelay: number
  targetPages: string[]
  startDate?: string
  endDate?: string
  createdAt: string
  updatedAt: string
}

export default function PopupsList() {
  const [popups, setPopups] = useState<Popup[]>([])
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [sortBy, setSortBy] = useState('newest')
  const [filterBy, setFilterBy] = useState('all')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingPopup, setEditingPopup] = useState<Popup | null>(null)

  // Mock data for now
  useEffect(() => {
    const mockPopups: Popup[] = [
      {
        id: '1',
        name: 'Newsletter Signup',
        title: 'Stay Updated!',
        content: 'Subscribe to our newsletter for exclusive offers and beauty tips.',
        type: 'newsletter',
        trigger: 'page_load',
        position: 'center',
        isActive: true,
        showDelay: 3000,
        targetPages: ['/', '/services', '/about'],
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        createdAt: '2025-12-01T00:00:00Z',
        updatedAt: '2025-12-01T00:00:00Z'
      },
      {
        id: '2',
        name: 'Holiday Promotion',
        title: 'Special Holiday Offer!',
        content: 'Get 20% off on all facial treatments this holiday season.',
        type: 'promotion',
        trigger: 'scroll',
        position: 'bottom',
        isActive: false,
        showDelay: 5000,
        targetPages: ['/services'],
        startDate: '2025-12-01',
        endDate: '2025-12-31',
        createdAt: '2025-11-15T00:00:00Z',
        updatedAt: '2025-11-15T00:00:00Z'
      }
    ]
    setPopups(mockPopups)
  }, [])

  const filteredPopups = popups.filter(popup => {
    if (filterBy === 'active') return popup.isActive
    if (filterBy === 'inactive') return !popup.isActive
    return true
  }).sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'name':
        return a.name.localeCompare(b.name)
      default:
        return 0
    }
  })

  const handleDelete = (id: string) => {
    setPopups(prev => prev.filter(p => p.id !== id))
    toast.success("Popup deleted (Mock)")
  }

  const handleToggleActive = (id: string) => {
    setPopups(prev => prev.map(p =>
      p.id === id ? { ...p, isActive: !p.isActive } : p
    ))
    toast.success("Popup status updated (Mock)")
  }

  const PopupForm = ({ popup, onClose }: { popup?: Popup, onClose: () => void }) => {
    const [formData, setFormData] = useState({
      name: popup?.name || '',
      title: popup?.title || '',
      content: popup?.content || '',
      type: popup?.type || 'newsletter',
      trigger: popup?.trigger || 'page_load',
      position: popup?.position || 'center',
      isActive: popup?.isActive ?? true,
      showDelay: popup?.showDelay || 3000,
      targetPages: popup?.targetPages || [],
      startDate: popup?.startDate || '',
      endDate: popup?.endDate || ''
    })

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()

      if (popup) {
        // Update
        setPopups(prev => prev.map(p =>
          p.id === popup.id ? {
            ...p,
            ...formData,
            updatedAt: new Date().toISOString()
          } : p
        ))
        toast.success("Popup updated (Mock)")
      } else {
        // Create
        const newPopup: Popup = {
          id: Date.now().toString(),
          ...formData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        setPopups(prev => [...prev, newPopup])
        toast.success("Popup created (Mock)")
      }

      onClose()
    }

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <Label htmlFor="type">Type</Label>
            <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value as any }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newsletter">Newsletter</SelectItem>
                <SelectItem value="promotion">Promotion</SelectItem>
                <SelectItem value="announcement">Announcement</SelectItem>
                <SelectItem value="survey">Survey</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            required
          />
        </div>

        <div>
          <Label htmlFor="content">Content</Label>
          <Textarea
            id="content"
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            rows={3}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="trigger">Trigger</Label>
            <Select value={formData.trigger} onValueChange={(value) => setFormData(prev => ({ ...prev, trigger: value as any }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="page_load">Page Load</SelectItem>
                <SelectItem value="scroll">Scroll</SelectItem>
                <SelectItem value="time">Time Delay</SelectItem>
                <SelectItem value="exit_intent">Exit Intent</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="position">Position</Label>
            <Select value={formData.position} onValueChange={(value) => setFormData(prev => ({ ...prev, position: value as any }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="center">Center</SelectItem>
                <SelectItem value="top">Top</SelectItem>
                <SelectItem value="bottom">Bottom</SelectItem>
                <SelectItem value="left">Left</SelectItem>
                <SelectItem value="right">Right</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="showDelay">Show Delay (ms)</Label>
            <Input
              id="showDelay"
              type="number"
              value={formData.showDelay}
              onChange={(e) => setFormData(prev => ({ ...prev, showDelay: parseInt(e.target.value) }))}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: !!checked }))}
            />
            <Label htmlFor="isActive">Active</Label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="endDate">End Date</Label>
            <Input
              id="endDate"
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {popup ? 'Update' : 'Create'} Popup
          </Button>
        </div>
      </form>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <ControlBar
          currentView={viewMode}
          onViewChange={setViewMode}
          selectedCount={selectedIds.length}
          onBulkAction={(action) => {
            if (action === 'delete' && selectedIds.length > 0) {
              selectedIds.forEach(id => handleDelete(id))
              setSelectedIds([])
            }
          }}
          placeholder="Search popups..."
          sortOptions={[
            { label: "Newest", value: "newest" },
            { label: "Name", value: "name" },
            { label: "Type", value: "type" }
          ]}
          onSortChange={setSortBy}
          filterOptions={[
            { label: "All", value: "all" },
            { label: "Active", value: "active" },
            { label: "Inactive", value: "inactive" }
          ]}
          onFilterChange={setFilterBy}
        />

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Popup
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Popup</DialogTitle>
            </DialogHeader>
            <PopupForm onClose={() => setIsCreateDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {viewMode === 'list' ? (
        <div className="space-y-2">
          {filteredPopups.map((popup) => (
            <Card key={popup.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Checkbox
                      checked={selectedIds.includes(popup.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedIds(prev => [...prev, popup.id])
                        } else {
                          setSelectedIds(prev => prev.filter(id => id !== popup.id))
                        }
                      }}
                    />
                    <div>
                      <h3 className="font-semibold">{popup.name}</h3>
                      <p className="text-sm text-muted-foreground">{popup.title}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {popup.type}
                        </span>
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          {popup.trigger}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          popup.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {popup.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleActive(popup.id)}
                    >
                      {popup.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Edit Popup</DialogTitle>
                        </DialogHeader>
                        <PopupForm popup={popup} onClose={() => {}} />
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(popup.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPopups.map((popup) => (
            <Card key={popup.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {popup.name}
                </CardTitle>
                <div className={`w-2 h-2 rounded-full ${popup.isActive ? 'bg-green-500' : 'bg-gray-300'}`} />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                  {popup.title}
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{popup.type}</span>
                  <span>{format(new Date(popup.createdAt), 'MMM d, yyyy')}</span>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleActive(popup.id)}
                  >
                    {popup.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Edit Popup</DialogTitle>
                      </DialogHeader>
                      <PopupForm popup={popup} onClose={() => {}} />
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(popup.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {filteredPopups.length === 0 && (
        <div className="text-center py-12">
          <MessageSquareMore className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No popups found</h3>
          <p className="text-muted-foreground">Create your first marketing popup to get started.</p>
        </div>
      )}
    </div>
  )
}