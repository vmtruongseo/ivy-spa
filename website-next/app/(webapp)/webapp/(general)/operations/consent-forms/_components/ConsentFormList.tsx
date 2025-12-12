'use client'

import React, { useState } from 'react';
import { ConsentForm } from '@/payload-types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Pagination from "@/components/admin/Pagination";
import { FileText, CheckCircle, Search, Filter, LayoutGrid, List as ListIcon, MoreHorizontal, Eye, Trash2, Edit, CheckSquare, XSquare } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { bulkDeleteConsentForms, bulkUpdateStatusConsentForms } from "@/actions/consent-forms";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter, useSearchParams } from 'next/navigation';
import SearchInput from '@/components/admin/SearchInput';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ConsentFormPreview from './ConsentFormPreview';

interface ConsentFormListProps {
  data: ConsentForm[];
  totalPages: number;
  currentPage: number;
}

export default function ConsentFormList({ 
  data, 
  totalPages, 
  currentPage,
}: ConsentFormListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedForm, setSelectedForm] = useState<ConsentForm | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkActionLoading, setIsBulkActionLoading] = useState(false);

  const handleStatusFilter = (status: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status) {
      params.set('where[isActive][equals]', status);
    } else {
      params.delete('where[isActive][equals]');
    }
    params.set('page', '1');
    router.push(`?${params.toString()}`);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(data.map(item => item.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedIds);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBulkDelete = async () => {
    if (!confirm('Are you sure you want to delete the selected templates? This action cannot be undone.')) return;
    
    setIsBulkActionLoading(true);
    const result = await bulkDeleteConsentForms(Array.from(selectedIds));
    setIsBulkActionLoading(false);

    if (result.success) {
      toast.success('Templates deleted successfully');
      setSelectedIds(new Set());
    } else {
      toast.error('Failed to delete templates');
    }
  };

  const handleBulkStatusUpdate = async (isActive: boolean) => {
    setIsBulkActionLoading(true);
    const result = await bulkUpdateStatusConsentForms(Array.from(selectedIds), isActive);
    setIsBulkActionLoading(false);

    if (result.success) {
      toast.success(`Templates ${isActive ? 'activated' : 'deactivated'} successfully`);
      setSelectedIds(new Set());
    } else {
      toast.error('Failed to update templates status');
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="space-y-6">
        {/* Control Bar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <SearchInput placeholder="Search templates..." />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleStatusFilter(null)}>
                  All Statuses
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusFilter('true')}>
                  Active
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusFilter('false')}>
                  Inactive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No templates found</h3>
          <p className="text-gray-500">Get started by adding a new consent form template.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <SearchInput placeholder="Search templates..." />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleStatusFilter(null)}>
                All Statuses
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStatusFilter('true')}>
                Active
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStatusFilter('false')}>
                Inactive
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="flex items-center gap-2 border rounded-md p-1 bg-gray-50">
          <Button
            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('grid')}
            className="h-8 px-2"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'table' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('table')}
            className="h-8 px-2"
          >
            <ListIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between bg-ivy-primary/10 p-4 rounded-lg border border-ivy-primary/20 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <span className="font-medium text-ivy-primary">{selectedIds.size} selected</span>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setSelectedIds(new Set())}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Clear selection
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleBulkStatusUpdate(true)}
              disabled={isBulkActionLoading}
              className="bg-white"
            >
              <CheckSquare className="w-4 h-4 mr-2 text-green-600" />
              Activate
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleBulkStatusUpdate(false)}
              disabled={isBulkActionLoading}
              className="bg-white"
            >
              <XSquare className="w-4 h-4 mr-2 text-gray-500" />
              Deactivate
            </Button>
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={handleBulkDelete}
              disabled={isBulkActionLoading}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>
      )}

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((form) => (
            <Card key={form.id} className={`hover:shadow-md transition-shadow ${selectedIds.has(form.id) ? 'ring-2 ring-ivy-primary border-ivy-primary' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <Checkbox 
                      checked={selectedIds.has(form.id)}
                      onCheckedChange={(checked) => handleSelectOne(form.id, checked as boolean)}
                    />
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-ivy-primary" />
                      <CardTitle className="text-base">{form.title}</CardTitle>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={form.isActive ? 'default' : 'secondary'}>
                      {form.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => setSelectedForm(form)} className="cursor-pointer">
                          <Eye className="mr-2 h-4 w-4" /> Quick View
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/webapp/operations/consent-forms/${form.id}`} className="cursor-pointer">
                            <Edit className="mr-2 h-4 w-4" /> Quick Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => window.open(`/admin/collections/consent-forms/${form.id}`, '_blank')} className="cursor-pointer">
                          <FileText className="mr-2 h-4 w-4" /> Full Edit (CMS)
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>Version: {form.version}</span>
                  </div>
                  {(form as any).category && (
                    <div className="text-xs text-gray-500">
                      Category: {typeof (form as any).category === 'object' ? (form as any).category.title : (form as any).category}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-md border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox 
                    checked={selectedIds.size === data.length && data.length > 0}
                    onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                  />
                </TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((form) => (
                <TableRow key={form.id} className={selectedIds.has(form.id) ? 'bg-ivy-primary/5' : ''}>
                  <TableCell>
                    <Checkbox 
                      checked={selectedIds.has(form.id)}
                      onCheckedChange={(checked) => handleSelectOne(form.id, checked as boolean)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-ivy-primary" />
                      {form.title}
                    </div>
                  </TableCell>
                  <TableCell>{form.version}</TableCell>
                  <TableCell>
                    {(form as any).category ? (typeof (form as any).category === 'object' ? (form as any).category.title : (form as any).category) : '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={form.isActive ? 'default' : 'secondary'}>
                      {form.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => setSelectedForm(form)} className="cursor-pointer">
                          <Eye className="mr-2 h-4 w-4" /> Quick View
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/webapp/operations/consent-forms/${form.id}`} className="cursor-pointer">
                            <Edit className="mr-2 h-4 w-4" /> Quick Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => window.open(`/admin/collections/consent-forms/${form.id}`, '_blank')} className="cursor-pointer">
                          <FileText className="mr-2 h-4 w-4" /> Full Edit (CMS)
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination totalPages={totalPages} currentPage={currentPage} />
      )}

      <Dialog open={!!selectedForm} onOpenChange={(open) => !open && setSelectedForm(null)}>
        <DialogContent className="max-w-5xl h-[90vh] flex flex-col p-0 gap-0">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle>Consent Form Preview</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden p-6 pt-2">
            {selectedForm && <ConsentFormPreview form={selectedForm} />}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
