'use client'

import React, { useState, useEffect } from 'react';
import { ConsentForm } from '@/payload-types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import ListPagination from "@/components/admin/ListPagination";
import { FileText, CheckCircle, Search, Filter, LayoutGrid, List as ListIcon, MoreHorizontal, Eye, Trash2, Edit, CheckSquare, XSquare } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { bulkDeleteConsentForms, bulkUpdateStatusConsentForms, bulkUpdateConsentForms } from "@/actions/consent-forms";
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
import { useLanguage } from '@/components/features/language/LanguageContext';
import { BulkAssignmentDialog } from '@/components/admin/BulkAssignmentDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ConsentFormPreview from './ConsentFormPreview';

interface ConsentFormListProps {
  data: ConsentForm[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
  allCategories?: { id: string; label: string }[];
  allServices?: { id: string; label: string }[];
}

// Helper function to get form title safely
const getFormTitle = (title: ConsentForm['title'], locale: 'en' | 'vi'): string => {
  if (typeof title === 'string') return title;
  return (title as any)?.[locale] || (title as any)?.en || (title as any)?.vi || 'Untitled';
};

// Helper function to get category title safely
const getCategoryTitle = (categories: any, locale: 'en' | 'vi' = 'en', allCategories: any[] = []): string => {
  if (!categories) return '-';

  const extractTitle = (item: any) => {
    if (!item) return 'Unknown';

    // If item is string (ID), try to find it in allCategories
    if (typeof item === 'string') {
      const found = allCategories.find((cat: any) => cat.id === item);
      if (found) {
        // Recursive call with found object
        return extractTitle(found);
      }
      return item;
    }

    // Handle object structure from different sources (lookup vs direct)
    // Lookup returns { id, label }
    if (item.label) return item.label;

    let title = item.title || item.name || 'Unknown';
    if (typeof title === 'object' && title !== null) {
      title = title[locale] || title.en || title.vi || 'Unknown';
    }
    return title;
  };

  if (Array.isArray(categories) && categories.length > 0) {
    const firstTitle = extractTitle(categories[0]);
    return categories.length > 1 ? `${firstTitle} +${categories.length - 1}` : firstTitle;
  }

  return extractTitle(categories);
};

export default function ConsentFormList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
  allCategories = [],
  allServices = [],
}: ConsentFormListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language } = useLanguage(); // Get current language
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedForm, setSelectedForm] = useState<ConsentForm | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkActionLoading, setIsBulkActionLoading] = useState(false);

  // Bulk Assign State
  const [isBulkAssignOpen, setIsBulkAssignOpen] = useState(false);
  const [bulkAssignType, setBulkAssignType] = useState<'service' | 'category' | null>(null);
  const [isBulkAssignLoading, setIsBulkAssignLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState(searchParams.get('query') || '');

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedIds.size > 0) {
        setSelectedIds(new Set());
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds.size]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const params = new URLSearchParams(searchParams.toString());
    if (query.trim()) {
      params.set('query', query.trim());
    } else {
      params.delete('query');
    }
    params.set('page', '1');
    router.push(`?${params.toString()}`);
  };

  const handleStatusFilter = (status: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status !== null) {
      // Convert string to boolean for proper filtering
      const isActive = status === 'true';
      params.set('where[isActive][equals]', isActive.toString());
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
    if (selectedIds.size === 0) {
      toast.error('Please select templates to delete');
      return;
    }

    if (!confirm('Are you sure you want to delete the selected templates? This action cannot be undone.')) return;

    setIsBulkActionLoading(true);
    const result = await bulkDeleteConsentForms(Array.from(selectedIds));
    setIsBulkActionLoading(false);

    if (result.success) {
      toast.success('Templates deleted successfully');
      setSelectedIds(new Set());
    } else {
      toast.error(result.error || 'Failed to delete templates');
    }
  };

  const handleBulkStatusUpdate = async (isActive: boolean) => {
    if (selectedIds.size === 0) {
      toast.error('Please select templates to update');
      return;
    }

    setIsBulkActionLoading(true);
    const result = await bulkUpdateStatusConsentForms(Array.from(selectedIds), isActive);
    setIsBulkActionLoading(false);

    if (result.success) {
      toast.success(`Templates ${isActive ? 'activated' : 'deactivated'} successfully`);
      setSelectedIds(new Set());
    } else {
      toast.error(result.error || 'Failed to update templates status');
    }
  };

  const handleBulkApplyGlobal = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Mark ${selectedIds.size} selected forms as Global (Required for All Services)?`)) return;

    setIsBulkActionLoading(true);
    try {
      const result = await bulkUpdateConsentForms(Array.from(selectedIds), { isRequiredForAllServices: true });
      if (result.success) {
        toast.success(`Updated ${result.count} forms to Global`);
        setSelectedIds(new Set());
        router.refresh();
      } else {
        toast.error('Failed to update consent forms');
      }
    } catch (error) {
      toast.error('Error applying global setting');
    } finally {
      setIsBulkActionLoading(false);
    }
  };

  const openBulkAssign = (type: 'service' | 'category') => {
    setBulkAssignType(type);
    setIsBulkAssignOpen(true);
  };

  const handleBulkAssignConfirm = async (ids: string[]) => {
    if (!bulkAssignType) return;
    setIsBulkAssignLoading(true);

    try {
      const payloadData: any = {};
      if (bulkAssignType === 'service') {
        payloadData.requiredServices = ids;
        payloadData.isRequiredForAllServices = false;
      } else if (bulkAssignType === 'category') {
        payloadData.requiredCategories = ids;
        payloadData.isRequiredForAllServices = false;
      }

      const result = await bulkUpdateConsentForms(Array.from(selectedIds), payloadData);
      if (result.success) {
        toast.success(`Updated ${result.count} forms`);
        setIsBulkAssignOpen(false);
        setBulkAssignType(null);
        setSelectedIds(new Set());
        router.refresh();
      } else {
        toast.error('Failed to update forms');
      }
    } catch (e) {
      toast.error('Error executing bulk assignment');
    } finally {
      setIsBulkAssignLoading(false);
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="space-y-6">
        {/* Control Bar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center gap-2 w-full sm:w-auto">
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
      <BulkAssignmentDialog
        isOpen={isBulkAssignOpen}
        onClose={() => setIsBulkAssignOpen(false)}
        onConfirm={handleBulkAssignConfirm}
        title={bulkAssignType === 'service' ? 'Assign Services' : 'Assign Categories'}
        description={`Select ${bulkAssignType === 'service' ? 'services' : 'categories'} to assign to the selected ${selectedIds.size} forms. This will make them non-global.`}
        options={bulkAssignType === 'service' ? allServices : allCategories}
        isLoading={isBulkAssignLoading}
      />

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="search"
              placeholder="Search templates..."
              className="pl-8 w-full sm:w-[250px]"
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleSearch(e.target.value)}
            />
          </div>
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
              title="Clear selection (Esc)"
            >
              Clear selection
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm" disabled={isBulkActionLoading}>
                  Bulk Assignment
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handleBulkApplyGlobal}>
                  Set as Global
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openBulkAssign('service')}>
                  Assign Services
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openBulkAssign('category')}>
                  Assign Categories
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBulkStatusUpdate(true)}
              disabled={isBulkActionLoading}
              className="bg-white"
            >
              <CheckSquare className="w-4 h-4 mr-2 text-green-600" />
              {isBulkActionLoading ? 'Activating...' : 'Activate'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBulkStatusUpdate(false)}
              disabled={isBulkActionLoading}
              className="bg-white"
            >
              <XSquare className="w-4 h-4 mr-2 text-gray-500" />
              {isBulkActionLoading ? 'Deactivating...' : 'Deactivate'}
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              disabled={isBulkActionLoading}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {isBulkActionLoading ? 'Deleting...' : 'Delete'}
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
                      <CardTitle className="text-base">{getFormTitle(form.title, language)}</CardTitle>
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
                  {(form as any).requiredCategories && (form as any).requiredCategories.length > 0 && (
                    <div className="text-xs text-gray-500">
                      Category: {getCategoryTitle((form as any).requiredCategories, language, allCategories)}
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
                      {getFormTitle(form.title, language)}
                    </div>
                  </TableCell>
                  <TableCell>{form.version}</TableCell>
                  <TableCell>
                    {getCategoryTitle((form as any).requiredCategories, language, allCategories)}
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

      {/* Pagination & Footer */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="text-sm text-gray-500">
          Showing {(currentPage - 1) * 10 + 1}-{Math.min(currentPage * 10, totalPages * 10)} (Total Pages: {totalPages})
        </div>
        {totalPages > 1 && (
          <ListPagination
            totalPages={totalPages}
            currentPage={currentPage}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            showingCount={data.length}
          />
        )}
      </div>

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
