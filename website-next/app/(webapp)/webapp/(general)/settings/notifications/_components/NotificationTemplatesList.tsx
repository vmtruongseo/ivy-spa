'use client';

import React, { useState } from 'react';
import PageHeader from '@/components/admin/PageHeader';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import ControlBar from '@/components/admin/ControlBar';
import { MessageSquare, MoreHorizontal, Edit, Trash2, Mail, Smartphone, Bell } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface NotificationTemplatesListProps {
  templates: any;
}

export default function NotificationTemplatesList({ templates }: NotificationTemplatesListProps) {
  const [view, setView] = useState<'list' | 'grid'>('list');

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'email': return <Mail className="w-3 h-3" />;
      case 'sms': return <Smartphone className="w-3 h-3" />;
      case 'push': return <Bell className="w-3 h-3" />;
      case 'zalo': return <MessageSquare className="w-3 h-3" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notification Templates"
        description="Manage email, SMS, and push notification templates"
        action={{
          label: "New Template",
          href: "/webapp/settings/notifications/new"
        }}
      />

      <ControlBar
        currentView={view}
        onViewChange={setView}
        placeholder="Search templates..."
        filterOptions={[
          { label: 'Email', value: 'email' },
          { label: 'SMS', value: 'sms' },
          { label: 'Push', value: 'push' },
          { label: 'Zalo', value: 'zalo' },
        ]}
        sortOptions={[
          { label: 'Newest First', value: '-createdAt' },
          { label: 'Oldest First', value: 'createdAt' },
          { label: 'Name A-Z', value: 'name' },
        ]}
      />

      {view === 'list' ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Trigger</TableHead>
                  <TableHead>Channels</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.docs.map((template: any) => (
                  <TableRow key={template.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-muted-foreground" />
                        {template.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {template.triggerEvent?.replace('-', ' ') || 'Manual'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {template.channels?.map((channel: string) => (
                          <Badge key={channel} variant="secondary" className="px-1.5 py-0.5">
                            {getChannelIcon(channel)}
                            <span className="ml-1 capitalize text-xs">{channel}</span>
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={template.active ? 'default' : 'secondary'}>
                        {template.active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {format(new Date(template.updatedAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/webapp/settings/notifications/${template.id}`}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {templates.docs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No templates found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.docs.map((template: any) => (
            <Card key={template.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium line-clamp-1">
                  {template.name}
                </CardTitle>
                <Badge variant={template.active ? 'default' : 'secondary'} className="text-xs">
                  {template.active ? 'Active' : 'Inactive'}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap gap-1 mb-2">
                    {template.channels?.map((channel: string) => (
                      <Badge key={channel} variant="secondary" className="px-1.5 py-0.5 text-xs">
                        {getChannelIcon(channel)}
                        <span className="ml-1 capitalize">{channel}</span>
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Trigger: {template.triggerEvent?.replace('-', ' ') || 'Manual'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Updated {format(new Date(template.updatedAt), 'MMM d, yyyy')}
                  </p>
                  <Button variant="outline" size="sm" className="w-full mt-2" asChild>
                    <Link href={`/webapp/settings/notifications/${template.id}`}>
                      Edit Template
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {templates.docs.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground border rounded-lg border-dashed">
              No templates found matching your criteria.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
