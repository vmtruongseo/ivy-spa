'use client'

import React, { useState, useEffect } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem
} from '@/components/ui/dropdown-menu'
import { 
  MoreHorizontal, 
  Search, 
  Lock, 
  Unlock, 
  Trash2, 
  Unlink, 
  LayoutGrid, 
  LayoutList, 
  ArrowUpDown, 
  Filter 
} from 'lucide-react'
import { getCards, updateCardStatus, unlinkCard } from '../../actions/cardActions'
import { useToast } from '@/hooks/use-toast'
import { format } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react'

interface CardListProps {
  initialData?: {
    docs: any[]
    totalPages: number
    page: number
    totalDocs: number
  }
}

export const CardList: React.FC<CardListProps> = ({ initialData }) => {
  const [data, setData] = useState<any[]>(initialData?.docs || [])
  const [loading, setLoading] = useState(!initialData)
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('newest')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(initialData?.totalPages || 1)
  const { toast } = useToast()

  const loadData = async () => {
    setLoading(true)
    try {
        const result = await getCards({ 
            page, 
            limit: 10, 
            query: search 
        })
        setData(result.docs)
        setTotalPages(result.totalPages)
        setPage(result.page || 1)
    } catch (error) {
        console.error(error)
        toast({ title: "Error", description: "Failed to load cards", variant: "destructive" })
    } finally {
        setLoading(false)
    }
  }

  useEffect(() => {
    if (!initialData) {
        loadData()
    }
  }, [page, search]) // Reload when page or search changes

  // Debounce search
  useEffect(() => {
      const timer = setTimeout(() => {
          if (search) loadData()
      }, 500)
      return () => clearTimeout(timer)
  }, [search])

  const handleStatusChange = async (id: string, status: 'active' | 'locked' | 'lost') => {
    try {
      await updateCardStatus(id, status)
      setData(prev => prev.map(card => card.id === id ? { ...card, status } : card))
      toast({ title: "Success", description: `Card status updated to ${status}` })
    } catch (error) {
      toast({ title: "Error", description: 'Failed to update status', variant: "destructive" })
    }
  }

  const handleUnlink = async (id: string) => {
    try {
      await unlinkCard(id)
      setData(prev => prev.map(card => card.id === id ? { ...card, customer: null } : card))
      toast({ title: "Success", description: 'Card unlinked successfully' })
    } catch (error) {
      toast({ title: "Error", description: 'Failed to unlink card', variant: "destructive" })
    }
  }

  // Client-side filtering for status (since backend might not support it yet, or we can add it later)
  const filteredData = data.filter(card => {
      const matchesStatus = statusFilter === 'all' || card.status === statusFilter;
      return matchesStatus;
  })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      if (sortBy === 'oldest') return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
      if (sortBy === 'last_used') return new Date(b.lastUsed || 0).getTime() - new Date(a.lastUsed || 0).getTime();
      return 0;
    });

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex items-center gap-2 w-full md:w-auto flex-1">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search cards..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                <SelectValue placeholder="Status" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="locked">Locked</SelectItem>
              <SelectItem value="lost">Lost</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[160px]">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4" />
                <SelectValue placeholder="Sort by" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest Created</SelectItem>
              <SelectItem value="oldest">Oldest Created</SelectItem>
              <SelectItem value="last_used">Recently Used</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <div className="flex items-center border rounded-md bg-muted/50 p-1">
            <Button 
              variant={viewMode === 'list' ? 'secondary' : 'ghost'} 
              size="icon" 
              className="h-8 w-8"
              onClick={() => setViewMode('list')}
            >
              <LayoutList className="h-4 w-4" />
            </Button>
            <Button 
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'} 
              size="icon" 
              className="h-8 w-8"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {viewMode === 'list' ? (
        <div className="rounded-md border bg-white shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Card ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Last Used</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="h-8 w-8 text-muted-foreground/50" />
                      <p>No cards found matching your filters.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((card) => (
                  <TableRow key={card.id}>
                    <TableCell className="font-medium">{card.uid}</TableCell>
                    <TableCell>
                      <Badge variant={
                        card.status === 'active' ? 'default' : 
                        card.status === 'locked' ? 'destructive' : 'secondary'
                      }>
                        {card.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {card.customer && typeof card.customer === 'object' ? (
                        <div className="flex flex-col">
                          <span className="font-medium">{card.customer.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {card.customer.relationTo === 'staff' ? 'Staff' : (card.customer.code || card.customer.phone)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground italic">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {card.lastUsed ? format(new Date(card.lastUsed), 'PP p') : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <CardActions 
                        card={card} 
                        onStatusChange={handleStatusChange} 
                        onUnlink={handleUnlink} 
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredData.map((card) => (
            <Card key={card.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {card.uid}
                </CardTitle>
                <Badge variant={
                  card.status === 'active' ? 'default' : 
                  card.status === 'locked' ? 'destructive' : 'secondary'
                }>
                  {card.status}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2">
                  {card.customer && typeof card.customer === 'object' ? card.customer.name : 'Unassigned'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {card.customer && typeof card.customer === 'object' ? (
                    card.customer.relationTo === 'staff' ? 'Staff Member' : (card.customer.code || card.customer.phone)
                  ) : 'No owner assigned'}
                </p>
                <div className="mt-4 text-xs text-muted-foreground">
                  Last used: {card.lastUsed ? format(new Date(card.lastUsed), 'PP p') : 'Never'}
                </div>
              </CardContent>
              <CardFooter className="bg-muted/50 p-2 flex justify-end">
                <CardActions 
                  card={card} 
                  onStatusChange={handleStatusChange} 
                  onUnlink={handleUnlink} 
                />
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1 || loading}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>
        <div className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          disabled={page === totalPages || loading}
        >
          Next
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  )
}

const CardActions = ({ card, onStatusChange, onUnlink }: { card: any, onStatusChange: any, onUnlink: any }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" size="icon">
        <MoreHorizontal className="h-4 w-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuLabel>Actions</DropdownMenuLabel>
      {card.status === 'active' ? (
        <DropdownMenuItem onClick={() => onStatusChange(card.id, 'locked')}>
          <Lock className="mr-2 h-4 w-4" /> Lock Card
        </DropdownMenuItem>
      ) : (
        <DropdownMenuItem onClick={() => onStatusChange(card.id, 'active')}>
          <Unlock className="mr-2 h-4 w-4" /> Unlock Card
        </DropdownMenuItem>
      )}
      {card.customer && (
        <DropdownMenuItem onClick={() => onUnlink(card.id)}>
          <Unlink className="mr-2 h-4 w-4" /> Unlink Owner
        </DropdownMenuItem>
      )}
      <DropdownMenuSeparator />
      <DropdownMenuItem className="text-red-600">
        <Trash2 className="mr-2 h-4 w-4" /> Delete
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)
