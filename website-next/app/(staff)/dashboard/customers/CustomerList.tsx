"use client"

import { useState, useMemo } from "react"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { 
  LayoutGrid, 
  List as ListIcon, 
  Table as TableIcon, 
  Search, 
  Filter, 
  Eye, 
  MoreHorizontal,
  Phone,
  Mail,
  Calendar,
  User
} from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"

interface Customer {
  id: string
  name: string
  email: string
  phone: string
  createdAt: string
  type: 'Member' | 'Guest'
  status: string
}

interface CustomerListProps {
  data: Customer[]
}

export default function CustomerList({ data }: CustomerListProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid' | 'list'>('table')
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("newest")

  const filteredAndSortedData = useMemo(() => {
    let result = [...data]

    // Filter by Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(c => 
        c.name?.toLowerCase().includes(query) || 
        c.phone?.includes(query) || 
        c.email?.toLowerCase().includes(query)
      )
    }

    // Filter by Type
    if (filterType !== "all") {
      result = result.filter(c => c.type.toLowerCase() === filterType)
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case "name-asc":
          return (a.name || "").localeCompare(b.name || "")
        case "name-desc":
          return (b.name || "").localeCompare(a.name || "")
        default:
          return 0
      }
    })

    return result
  }, [data, searchQuery, filterType, sortBy])

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Search by name, phone, or email..." 
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[140px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="member">Members</SelectItem>
              <SelectItem value="guest">Guests</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="name-asc">Name (A-Z)</SelectItem>
              <SelectItem value="name-desc">Name (Z-A)</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center border rounded-md bg-gray-50 p-1">
            <Button
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode('table')}
              title="Table View"
            >
              <TableIcon className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <ListIcon className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      {filteredAndSortedData.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-dashed">
          <p className="text-gray-500">No customers found matching your criteria.</p>
        </div>
      ) : (
        <>
          {/* Table View */}
          {viewMode === 'table' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Contact Info</TableHead>
                    <TableHead>First Seen</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedData.map((customer) => (
                    <TableRow key={customer.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary font-bold text-xs">
                            {customer.name?.charAt(0)?.toUpperCase() || 'G'}
                          </div>
                          {customer.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={customer.type === 'Member' ? 'default' : 'secondary'} className={customer.type === 'Member' ? 'bg-ivy-primary hover:bg-ivy-primary/90' : ''}>
                          {customer.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col text-sm">
                          <span className="text-gray-900">{customer.phone}</span>
                          <span className="text-gray-500 text-xs">{customer.email}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-500">
                        {format(new Date(customer.createdAt), 'dd/MM/yyyy')}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                          {customer.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/dashboard/customers/${customer.id}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* List View */}
          {viewMode === 'list' && (
            <div className="space-y-3">
              {filteredAndSortedData.map((customer) => (
                <div key={customer.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="w-12 h-12 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary font-bold text-lg">
                      {customer.name?.charAt(0)?.toUpperCase() || 'G'}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{customer.name}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                        <Badge variant={customer.type === 'Member' ? 'default' : 'secondary'} className={`text-xs ${customer.type === 'Member' ? 'bg-ivy-primary' : ''}`}>
                          {customer.type}
                        </Badge>
                        <span>•</span>
                        <span>Joined {format(new Date(customer.createdAt), 'MMM yyyy')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-8 w-full md:w-auto text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      {customer.phone}
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      {customer.email !== 'N/A' ? customer.email : <span className="text-gray-400 italic">No email</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                    <Link href={`/dashboard/customers/${customer.id}`} className="w-full md:w-auto">
                      <Button variant="outline" className="w-full">
                        View Profile
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Grid View */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAndSortedData.map((customer) => (
                <Card key={customer.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <div className="w-20 h-20 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary font-bold text-3xl mb-4">
                      {customer.name?.charAt(0)?.toUpperCase() || 'G'}
                    </div>
                    
                    <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1">{customer.name}</h3>
                    <Badge variant={customer.type === 'Member' ? 'default' : 'secondary'} className={`mb-4 ${customer.type === 'Member' ? 'bg-ivy-primary' : ''}`}>
                      {customer.type}
                    </Badge>

                    <div className="w-full space-y-3 text-sm text-gray-600 mb-6">
                      <div className="flex items-center justify-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        {customer.phone}
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="truncate max-w-[180px]">{customer.email !== 'N/A' ? customer.email : '-'}</span>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {format(new Date(customer.createdAt), 'dd/MM/yyyy')}
                      </div>
                    </div>

                    <Link href={`/dashboard/customers/${customer.id}`} className="w-full">
                      <Button className="w-full bg-ivy-primary hover:bg-ivy-primary/90 text-white">
                        View Profile
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
