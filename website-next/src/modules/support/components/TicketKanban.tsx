'use client'

import { useState, useEffect } from 'react'
import { MoreHorizontal, Plus, Clock, MessageSquare, AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Ticket {
  id: string
  title: string
  customer: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  assignee?: string
  dueDate?: string
  tags: string[]
  comments: number
  status: 'new' | 'open' | 'pending' | 'resolved'
}

interface Column {
  id: string
  title: string
  color: string
  tickets: Ticket[]
}

export function TicketKanban() {
  const [columns, setColumns] = useState<Column[]>([
    { id: 'new', title: 'Mới tiếp nhận', color: 'bg-blue-500', tickets: [] },
    { id: 'open', title: 'Đang xử lý', color: 'bg-yellow-500', tickets: [] },
    { id: 'pending', title: 'Chờ phản hồi', color: 'bg-purple-500', tickets: [] },
    { id: 'contacted', title: 'Đã liên hệ', color: 'bg-orange-500', tickets: [] },
    { id: 'resolved', title: 'Đã giải quyết', color: 'bg-green-500', tickets: [] }
  ])

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await fetch('/api/support/tickets')
        const data = await res.json()
        if (data.docs) {
          const tickets: Ticket[] = data.docs.map((doc: any) => ({
            id: doc.id,
            title: doc.message ? doc.message.substring(0, 50) + (doc.message.length > 50 ? '...' : '') : 'No Title',
            customer: doc.name,
            priority: doc.priority || 'medium',
            assignee: doc.assignedAgent?.name,
            dueDate: doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : undefined,
            tags: doc.aiAnalysis?.suggestedCategory ? [doc.aiAnalysis.suggestedCategory] : [],
            comments: 0,
            status: doc.status || 'new'
          }))

          setColumns(prev => prev.map(col => ({
            ...col,
            tickets: tickets.filter(t => {
              if (col.id === 'in-progress') return t.status === 'open' // Map 'in-progress' UI to 'open' DB status if needed, but here I changed column ID to 'open'
              return t.status === col.id
            })
          })))
        }
      } catch (e) {
        console.error(e)
      }
    }
    fetchTickets()
  }, [])

  return (
    <div className="h-full overflow-x-auto">
      <div className="flex gap-6 min-w-max p-6 h-full">
        {columns.map(column => (
          <div key={column.id} className="w-80 flex flex-col h-full max-h-full">
            {/* Column Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className={cn("w-3 h-3 rounded-full", column.color)}></div>
                <h3 className="font-bold text-gray-700">{column.title}</h3>
                <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full font-medium">
                  {column.tickets.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600">
                  <Plus size={16} />
                </button>
                <button className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600">
                  <MoreHorizontal size={16} />
                </button>
              </div>
            </div>

            {/* Tickets List */}
            <div className="flex-1 bg-gray-50/50 rounded-xl p-2 space-y-3 overflow-y-auto border border-gray-100">
              {column.tickets.map(ticket => (
                <div 
                  key={ticket.id}
                  className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide",
                      ticket.priority === 'high' || ticket.priority === 'urgent' ? "bg-red-100 text-red-600" :
                      ticket.priority === 'medium' ? "bg-orange-100 text-orange-600" :
                      "bg-green-100 text-green-600"
                    )}>
                      {ticket.priority}
                    </span>
                    <button className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 transition-opacity">
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                  
                  <h4 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2">{ticket.title}</h4>
                  <p className="text-xs text-gray-500 mb-3">{ticket.customer}</p>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {ticket.tags.map(tag => (
                      <span key={tag} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-50 text-xs text-gray-400">
                    <div className="flex items-center gap-3">
                      {ticket.dueDate && (
                        <div className="flex items-center gap-1 text-orange-500">
                          <Clock size={12} />
                          <span>{ticket.dueDate}</span>
                        </div>
                      )}
                      {ticket.comments > 0 && (
                        <div className="flex items-center gap-1">
                          <MessageSquare size={12} />
                          <span>{ticket.comments}</span>
                        </div>
                      )}
                    </div>
                    {ticket.assignee && (
                      <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-[10px]" title={ticket.assignee}>
                        {ticket.assignee.charAt(0)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {/* Add Button */}
              <button className="w-full py-2 flex items-center justify-center gap-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg border border-dashed border-gray-300 transition-colors text-sm">
                <Plus size={16} />
                <span>Thêm thẻ mới</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
