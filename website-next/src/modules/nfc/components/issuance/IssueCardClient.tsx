'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { IssueCardModal } from '@/modules/nfc/components/issuance/IssueCardModal'
import { Search, User, RefreshCw, PlusCircle, Loader2 } from 'lucide-react'
import { lookupCustomer } from '@/modules/crm/actions/customerLookup'
import { getPendingCardRequests, updateCardRequestStatus } from '../../actions/requestActions'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'

export function IssueCardClient() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [pendingRequests, setPendingRequests] = useState<any[]>([])
  const [loadingRequests, setLoadingRequests] = useState(true)
  const [activeRequest, setActiveRequest] = useState<any>(null)

  useEffect(() => {
    loadPendingRequests()
  }, [])

  const loadPendingRequests = async () => {
    setLoadingRequests(true)
    try {
        const data = await getPendingCardRequests()
        setPendingRequests(data)
    } catch (error) {
        console.error('Failed to load pending requests', error)
    } finally {
        setLoadingRequests(false)
    }
  }

  const handleSearch = async () => {
    if (searchQuery.length < 3) {
        toast.error('Please enter at least 3 characters')
        return
    }
    
    setIsSearching(true)
    try {
        // Try phone search first
        const result = await lookupCustomer(searchQuery, 'phone')
        
        if (result.success && result.customer) {
            setSelectedCustomer(result.customer)
            setActiveRequest(null) // Clear active request if manual search
            toast.success('Customer found')
        } else {
            toast.error('Customer not found')
            setSelectedCustomer(null)
        }
    } catch (error) {
        console.error(error)
        toast.error('Search failed')
    } finally {
        setIsSearching(false)
    }
  }

  const handleSelectRequest = (request: any) => {
      setSelectedCustomer(request.customer)
      setActiveRequest(request)
      setIsModalOpen(true)
  }

  const handleIssueComplete = async () => {
      setIsModalOpen(false)
      if (activeRequest) {
          try {
              await updateCardRequestStatus(activeRequest.id, 'completed')
              toast.success('Request marked as completed')
              loadPendingRequests() // Refresh list
          } catch (error) {
              toast.error('Failed to update request status')
          }
      }
      setSelectedCustomer(null)
      setActiveRequest(null)
  }

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Issue Membership Card</h1>
        <p className="text-muted-foreground">Search for a customer or select from pending requests.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
          {/* Left Column: Search */}
          <div className="space-y-6">
            <Card>
                <CardHeader>
                <CardTitle>Find Customer</CardTitle>
                <CardDescription>Enter name, phone number, or customer code.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                <div className="flex gap-2">
                    <div className="grid w-full items-center gap-1.5">
                    <Label htmlFor="search">Search</Label>
                    <Input 
                        id="search" 
                        placeholder="e.g. 0901234567" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    </div>
                    <Button className="mt-auto" onClick={handleSearch} disabled={isSearching}>
                        {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
                        Search
                    </Button>
                </div>

                {selectedCustomer && !activeRequest && (
                    <div className="mt-6 border rounded-lg p-4 bg-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                        <h3 className="font-bold text-lg">{selectedCustomer.fullName || selectedCustomer.name}</h3>
                        <p className="text-sm text-muted-foreground">{selectedCustomer.code} • {selectedCustomer.phone}</p>
                        </div>
                    </div>
                    <Button onClick={() => setIsModalOpen(true)}>
                        Issue Card
                    </Button>
                    </div>
                )}
                </CardContent>
            </Card>
          </div>

          {/* Right Column: Pending Requests */}
          <div className="space-y-6">
              <Card className="h-full">
                  <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                          Pending Issuance
                          <Badge variant="secondary">{pendingRequests.length}</Badge>
                      </CardTitle>
                      <CardDescription>Approved requests waiting for physical card.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      {loadingRequests ? (
                          <div className="flex justify-center py-8">
                              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                          </div>
                      ) : pendingRequests.length === 0 ? (
                          <div className="text-center py-8 text-gray-500">
                              No pending requests found.
                          </div>
                      ) : (
                          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                              {pendingRequests.map((request) => (
                                  <div key={request.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                                      <div className="flex items-center gap-3">
                                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${request.type === 'replacement' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                                              {request.type === 'replacement' ? <RefreshCw className="w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
                                          </div>
                                          <div>
                                              <p className="font-medium text-sm">{request.customer?.name}</p>
                                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                                  <span className="capitalize">{request.type}</span>
                                                  <span>•</span>
                                                  <span>{format(new Date(request.createdAt), 'MMM d')}</span>
                                              </div>
                                          </div>
                                      </div>
                                      <Button size="sm" variant="outline" onClick={() => handleSelectRequest(request)}>
                                          Issue
                                      </Button>
                                  </div>
                              ))}
                          </div>
                      )}
                  </CardContent>
              </Card>
          </div>
      </div>

      {selectedCustomer && (
        <IssueCardModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          customer={selectedCustomer}
          onSuccess={handleIssueComplete}
        />
      )}
    </div>
  )
}
