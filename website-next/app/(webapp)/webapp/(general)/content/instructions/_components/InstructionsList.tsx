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
import ListPagination from '@/components/admin/ListPagination';
import { FileText, MoreHorizontal, Edit, Trash2, Eye } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { deleteInstruction, bulkUpdateInstructions } from '@/actions/content';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import { RichTextRenderer } from '@/modules/service-ops/components/Consent/RichTextRenderer';
import { BulkAssignmentDialog } from '@/components/admin/BulkAssignmentDialog';

interface InstructionsListProps {
  instructions: any;
  allServices?: { id: string; label: string }[];
  allCategories?: { id: string; label: string }[];
}

export default function InstructionsList({ instructions, allServices = [], allCategories = [] }: InstructionsListProps) {
  const [view, setView] = useState<'list' | 'grid'>('list');
  const [selectedInstruction, setSelectedInstruction] = useState<any>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [instructionToDelete, setInstructionToDelete] = useState<any>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // Bulk Assign State
  const [isBulkAssignOpen, setIsBulkAssignOpen] = useState(false);
  const [bulkAssignType, setBulkAssignType] = useState<'service' | 'category' | null>(null);
  const [isBulkAssignLoading, setIsBulkAssignLoading] = useState(false);

  const router = useRouter();

  const handleQuickView = (instruction: any) => {
    setSelectedInstruction(instruction);
    setIsQuickViewOpen(true);
  };

  const handleDeleteClick = (instruction: any) => {
    setInstructionToDelete(instruction);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!instructionToDelete) return;

    try {
      const result = await deleteInstruction(instructionToDelete.id);
      if (result.success) {
        toast.success('Instruction deleted successfully');
        router.refresh();
      } else {
        toast.error('Failed to delete instruction');
      }
    } catch (error) {
      toast.error('An error occurred while deleting');
    } finally {
      setIsDeleteDialogOpen(false);
      setInstructionToDelete(null);
    }
  };
  const handleSelectItem = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedItems(prev => [...prev, id]);
    } else {
      setSelectedItems(prev => prev.filter(item => item !== id));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(instructions.docs.map((inst: any) => inst.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedItems.length === 0) return;

    try {
      const deletePromises = selectedItems.map(id => deleteInstruction(id));
      const results = await Promise.all(deletePromises);

      const successCount = results.filter(r => r.success).length;
      const failCount = results.length - successCount;

      if (successCount > 0) {
        toast.success(`Deleted ${successCount} instruction${successCount > 1 ? 's' : ''}`);
      }
      if (failCount > 0) {
        toast.error(`Failed to delete ${failCount} instruction${failCount > 1 ? 's' : ''}`);
      }

      setSelectedItems([]);
      router.refresh();
    } catch (error) {
      toast.error('Failed to delete instructions');
    }
  };

  const handleBulkApplyGlobal = async () => {
    if (selectedItems.length === 0) return;
    if (!confirm(`Mark ${selectedItems.length} selected instructions as Global (Apply to All)?`)) return;

    try {
      const result = await bulkUpdateInstructions(selectedItems, { isGlobal: true });
      if (result.success) {
        toast.success(`Updated ${result.count} instructions to Global`);
        setSelectedItems([]);
        router.refresh();
      } else {
        toast.error('Failed to update instructions');
      }
    } catch (error) {
      toast.error('Error applying global setting');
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
      const data: any = {};
      if (bulkAssignType === 'service') {
        data.relatedServices = ids;
        // If assigning services, typically we might want to unset global? 
        // Or maybe just add services. Let's assume just adding relation.
        // However, if isGlobal is true, these won't show in admin usually (conditional).
        // Let's explicitly set isGlobal to false if we are assigning specific items to avoid confusion, 
        // or leave it to user? 
        // Better to set isGlobal to false if assigning specific Scope.
        data.isGlobal = false;
      } else if (bulkAssignType === 'category') {
        data.relatedCategories = ids;
        data.isGlobal = false;
      }

      const result = await bulkUpdateInstructions(selectedItems, data);
      if (result.success) {
        toast.success(`Updated ${result.count} instructions`);
        setIsBulkAssignOpen(false);
        setBulkAssignType(null);
        setSelectedItems([]);
        router.refresh();
      } else {
        toast.error('Failed to update instructions');
      }
    } catch (e) {
      toast.error('Error executing bulk assignment');
    } finally {
      setIsBulkAssignLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Instructions"
        description="Manage pre-treatment and post-treatment guides"
        action={{
          label: "New Instruction",
          href: "/webapp/content/instructions/new"
        }}
      />

      <BulkAssignmentDialog
        isOpen={isBulkAssignOpen}
        onClose={() => setIsBulkAssignOpen(false)}
        onConfirm={handleBulkAssignConfirm}
        title={bulkAssignType === 'service' ? 'Assign Services' : 'Assign Categories'}
        description={`Select ${bulkAssignType === 'service' ? 'services' : 'categories'} to assign to the selected ${selectedItems.length} instructions. This will make them non-global.`}
        options={bulkAssignType === 'service' ? allServices : allCategories}
        isLoading={isBulkAssignLoading}
      />

      <ControlBar
        currentView={view}
        onViewChange={setView}
        placeholder="Search instructions..."
        filterOptions={[
          { label: 'Pre-Treatment', value: 'pre-treatment' },
          { label: 'Post-Treatment', value: 'post-treatment' },
          { label: 'General', value: 'general' },
        ]}
        sortOptions={[
          { label: 'Newest First', value: '-createdAt' },
          { label: 'Oldest First', value: 'createdAt' },
          { label: 'Title A-Z', value: 'title' },
        ]}
      />

      {selectedItems.length > 0 && (
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <span className="text-sm text-muted-foreground">
            {selectedItems.length} item{selectedItems.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setSelectedItems([])}>
              Clear
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm">
                  Bulk Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handleBulkApplyGlobal}>
                  Set as Global (All Services)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openBulkAssign('service')}>
                  Assign Specific Services
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openBulkAssign('category')}>
                  Assign Specific Categories
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-600" onClick={handleBulkDelete}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Selected
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}

      {view === 'list' ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedItems.length === instructions.docs.length && instructions.docs.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Scope</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {instructions.docs.map((instruction: any) => (
                  <TableRow
                    key={instruction.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleQuickView(instruction)}
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedItems.includes(instruction.id)}
                        onCheckedChange={(checked) => handleSelectItem(instruction.id, checked as boolean)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        {instruction.title}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {instruction.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {instruction.applyTo || 'global'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={instruction.active ? 'default' : 'secondary'}>
                        {instruction.active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {format(new Date(instruction.updatedAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleQuickView(instruction); }}>
                            <Eye className="w-4 h-4 mr-2" />
                            Quick View
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/webapp/content/instructions/${instruction.id}`}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={(e) => { e.stopPropagation(); handleDeleteClick(instruction); }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {instructions.docs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No instructions found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {instructions.docs.map((instruction: any) => (
            <Card
              key={instruction.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleQuickView(instruction)}
            >
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium line-clamp-1">
                  {instruction.title}
                </CardTitle>
                <Badge variant={instruction.active ? 'default' : 'secondary'} className="text-xs">
                  {instruction.active ? 'Active' : 'Inactive'}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <Badge variant="outline" className="w-fit capitalize">
                      {instruction.type}
                    </Badge>
                    <Badge variant="secondary" className="w-fit capitalize">
                      {instruction.applyTo || 'global'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Updated {format(new Date(instruction.updatedAt), 'MMM d, yyyy')}
                  </p>
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickView(instruction);
                      }}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      className="flex-1"
                      asChild
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Link href={`/webapp/content/instructions/${instruction.id}`}>
                        Edit
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {instructions.docs.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground border rounded-lg border-dashed">
              No instructions found matching your criteria.
            </div>
          )}
        </div>
      )}

      {/* Quick View Dialog */}
      <Dialog open={isQuickViewOpen} onOpenChange={setIsQuickViewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle className="text-xl">{selectedInstruction?.title}</DialogTitle>
                <DialogDescription className="mt-2">
                  <div className="flex flex-wrap gap-2 items-center">
                    <Badge variant="outline" className="capitalize">
                      {selectedInstruction?.type}
                    </Badge>
                    <Badge variant="secondary" className="capitalize">
                      {selectedInstruction?.applyTo || 'global'}
                    </Badge>
                    <Badge variant={selectedInstruction?.active ? 'default' : 'secondary'}>
                      {selectedInstruction?.active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </DialogDescription>
              </div>
              <div className="text-right text-sm text-muted-foreground">
                <div>Created: {selectedInstruction?.createdAt ? format(new Date(selectedInstruction.createdAt), 'MMM d, yyyy') : 'N/A'}</div>
                <div>Updated: {selectedInstruction?.updatedAt ? format(new Date(selectedInstruction.updatedAt), 'MMM d, yyyy') : 'N/A'}</div>
              </div>
            </div>
          </DialogHeader>
          <div className="space-y-6">
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <RichTextRenderer content={selectedInstruction?.content} />
            </div>

            {selectedInstruction?.applyTo === 'category' && selectedInstruction.relatedCategories?.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="text-sm font-medium mb-2">Applied Categories:</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedInstruction.relatedCategories.map((cat: any) => (
                    <Badge key={cat.id} variant="outline">{cat.title}</Badge>
                  ))}
                </div>
              </div>
            )}

            {selectedInstruction?.applyTo === 'service' && selectedInstruction.relatedServices?.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="text-sm font-medium mb-2">Applied Services:</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedInstruction.relatedServices.map((svc: any) => (
                    <Badge key={svc.id} variant="outline">{svc.title}</Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t pt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsQuickViewOpen(false)}>
                Close
              </Button>
              <Button asChild>
                <Link href={`/webapp/content/instructions/${selectedInstruction?.id}`}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Link>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the instruction
              "{instructionToDelete?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <div className="mt-auto pt-4 border-t">
        <ListPagination
          totalPages={instructions.totalPages}
          currentPage={instructions.page}
          totalItems={instructions.totalDocs}
          itemsPerPage={instructions.limit}
          showingCount={instructions.docs.length}
        />
      </div>
    </div>
  );
}
