'use client'

import React, { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Search, Calendar, Clock, User, MapPin, Download } from 'lucide-react'
import { getStaffTimekeepingLogs } from '@/modules/nfc/actions/logActions'
import { useToast } from '@/hooks/use-toast'

export default function StaffTimekeepingPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0])
  const { toast } = useToast()

  useEffect(() => {
    loadLogs()
  }, [date])

  const loadLogs = async () => {
    setLoading(true)
    try {
      // Set range for the selected day (00:00 to 23:59)
      const startDate = new Date(date)
      startDate.setHours(0, 0, 0, 0)
      
      const endDate = new Date(date)
      endDate.setHours(23, 59, 59, 999)

      const data = await getStaffTimekeepingLogs({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        limit: 100
      })
      setLogs(data.docs)
    } catch (error) {
      console.error(error)
      toast({
        title: "Error",
        description: "Failed to load timekeeping logs",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Staff Timekeeping</h1>
          <p className="text-muted-foreground">
            Monitor staff check-in/check-out activity via NFC.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadLogs}>
            Refresh
          </Button>
          <Button>
            <Download className="mr-2 h-4 w-4" /> Export Report
          </Button>
        </div>
      </div>

      {/* Control Bar */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)}
              className="w-full md:w-[200px]"
            />
          </div>
          <div className="relative flex-1 w-full">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search staff name..." className="pl-8" />
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Check-ins</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{logs.length}</div>
            <p className="text-xs text-muted-foreground">For {format(new Date(date), 'PP')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(logs.map(l => l.card?.customer?.id)).size}
            </div>
            <p className="text-xs text-muted-foreground">Unique staff members</p>
          </CardContent>
        </Card>
      </div>

      {/* Logs Table */}
      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Staff Member</TableHead>
              <TableHead>Card ID</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">Loading...</TableCell>
              </TableRow>
            ) : logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No check-in records found for this date.
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => {
                const staff = log.card?.customer
                return (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium">
                      {format(new Date(log.timestamp), 'HH:mm:ss')}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{staff?.name || 'Unknown'}</span>
                        <span className="text-xs text-muted-foreground">{staff?.email || staff?.phone}</span>
                      </div>
                    </TableCell>
                    <TableCell>{log.card?.cardNumber || log.card?.uid}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span>{log.location?.name || 'Main Branch'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                        {log.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
