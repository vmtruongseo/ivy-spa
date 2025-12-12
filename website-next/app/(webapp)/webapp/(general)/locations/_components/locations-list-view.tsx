"use client";

import { useState, useTransition } from "react";
import { DataTable } from "@/components/ui/data-table";
import { columns, Location } from "./columns";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Filter, LayoutGrid, List as ListIcon, Trash2 } from "lucide-react";
import Link from "next/link";
import { deleteLocations } from "@/actions/operations";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface LocationsListViewProps {
  data: Location[];
  permissions: {
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
  };
}

export function LocationsListView({ data, permissions }: LocationsListViewProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [rowSelection, setRowSelection] = useState({});
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Filter data based on search and status
  const filteredData = data.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.address?.city?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const selectedCount = Object.keys(rowSelection).length;

  const handleBulkDelete = () => {
    const selectedIds = Object.keys(rowSelection);
    startTransition(async () => {
      const result = await deleteLocations(selectedIds);
      if (result.success) {
        toast.success("Locations deleted successfully");
        setRowSelection({});
        setShowDeleteDialog(false);
      } else {
        toast.error(result.error || "Failed to delete locations");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full sm:max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search locations by name or city..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto">
          {selectedCount > 0 && permissions.canDelete && (
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete ({selectedCount})
            </Button>
          )}
          <div className="flex border rounded-md bg-muted/50 p-1">
            <Button
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-8 px-2"
              onClick={() => setViewMode('table')}
            >
              <ListIcon className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-8 px-2"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
          
          {permissions.canCreate && (
            <Button asChild className="bg-ivy-primary hover:bg-ivy-primary-dark text-white">
              <Link href="/webapp/locations/create">
                <Plus className="w-4 h-4 mr-2" />
                Add Location
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Data Display */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-lg border shadow-sm">
          <DataTable 
            columns={columns} 
            data={filteredData} 
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredData.map(location => (
            <div key={location.id} className="bg-white rounded-lg border shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg text-gray-900">{location.name}</h3>
                  <p className="text-sm text-muted-foreground capitalize">{location.type} Branch</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  location.status === 'active' ? 'bg-green-100 text-green-800' : 
                  location.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' : 
                  'bg-gray-100 text-gray-800'
                }`}>
                  {location.status}
                </span>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2 text-gray-600">
                  <span className="font-medium min-w-[60px]">Address:</span>
                  <span>
                    {location.address?.street}<br/>
                    {location.address?.city}, {location.address?.province}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <span className="font-medium min-w-[60px]">Phone:</span>
                  <span>{location.contact?.phone || 'N/A'}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t flex justify-end gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/webapp/locations/${location.id}`}>View Details</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete {selectedCount} selected location{selectedCount !== 1 ? 's' : ''} and remove data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleBulkDelete();
              }}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Delete Selected"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
