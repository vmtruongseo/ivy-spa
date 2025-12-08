'use client'

import React from 'react';
import { Ticket, Customer, Staff } from '@/payload-types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, Clock, CheckCircle, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface TicketKanbanProps {
  initialData: Ticket[];
}

const COLUMNS = [
  { id: 'open', label: 'Open', color: 'bg-blue-500' },
  { id: 'in_progress', label: 'In Progress', color: 'bg-yellow-500' },
  { id: 'waiting_customer', label: 'Waiting Customer', color: 'bg-purple-500' },
  { id: 'resolved', label: 'Resolved', color: 'bg-green-500' },
];

export default function TicketKanban({ initialData }: TicketKanbanProps) {
  const getTicketsByStatus = (status: string) => {
    return initialData.filter(ticket => ticket.status === status);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="h-full overflow-x-auto">
      <div className="flex gap-4 h-full min-w-[1000px] pb-4">
        {COLUMNS.map(column => (
          <div key={column.id} className="flex-1 min-w-[280px] flex flex-col bg-gray-50/50 rounded-lg border border-gray-200">
            <div className="p-3 border-b border-gray-200 flex items-center justify-between bg-white rounded-t-lg">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${column.color}`} />
                <h3 className="font-medium text-sm text-gray-900">{column.label}</h3>
              </div>
              <Badge variant="secondary" className="text-xs">
                {getTicketsByStatus(column.id).length}
              </Badge>
            </div>

            <ScrollArea className="flex-1 p-3">
              <div className="space-y-3">
                {getTicketsByStatus(column.id).map(ticket => {
                  const customer = ticket.customer as Customer;
                  const assignedTo = ticket.assignedTo as Staff;
                  
                  return (
                    <Link href={`/webapp/support/tickets/${ticket.id}`} key={ticket.id} className="block">
                      <Card className="hover:shadow-md transition-shadow cursor-pointer border-gray-200">
                        <CardContent className="p-3 space-y-3">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-sm font-medium text-gray-900 line-clamp-2 leading-tight">
                              {ticket.subject}
                            </h4>
                            <Button variant="ghost" size="icon" className="h-6 w-6 -mt-1 -mr-1 text-gray-400">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="flex items-center justify-between">
                            <Badge variant="outline" className={`text-xs capitalize border ${getPriorityColor(ticket.priority || 'low')}`}>
                              {ticket.priority}
                            </Badge>
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(ticket.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <div className="flex items-center gap-2">
                              <Avatar className="w-5 h-5">
                                <AvatarFallback className="text-[10px]">
                                  {customer?.fullName?.substring(0, 2).toUpperCase() || 'GU'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-xs text-gray-600 truncate max-w-[80px]">
                                {customer?.fullName || 'Guest'}
                              </span>
                            </div>
                            
                            {assignedTo && (
                              <Avatar className="w-5 h-5 border border-white shadow-sm" title={(assignedTo.name as any)?.en}>
                                <AvatarFallback className="bg-blue-100 text-blue-700 text-[10px]">
                                  {((assignedTo.name as any)?.en || 'ST').substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </ScrollArea>
          </div>
        ))}
      </div>
    </div>
  );
}
