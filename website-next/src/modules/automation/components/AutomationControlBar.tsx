/**
 * Automation Control Bar - Search, filter, sort, and tag filtering for workflows
 *
 * Created: 2025-12-17
 * @module automation/components/AutomationControlBar
 */

'use client';

import React, { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, Filter, SortAsc, SortDesc, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  description?: string;
  category?: string;
  tags?: string[];
  isActive?: boolean;
  updatedAt: string;
  trigger?: { type: string };
}

interface AutomationControlBarProps {
  workflows: Workflow[];
  categories: string[];
  allTags: string[];
  onWorkflowsFiltered: (workflows: Workflow[]) => void;
  currentPage?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export default function AutomationControlBar({
  workflows,
  categories,
  allTags,
  onWorkflowsFiltered,
  currentPage = 1,
  pageSize = 10,
  totalCount = 0,
  onPageChange,
  onPageSizeChange
}: AutomationControlBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('updated-desc');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Filter and sort workflows
  const filteredWorkflows = useMemo(() => {
    let filtered = workflows.filter(workflow => {
      // Search filter
      const matchesSearch = !searchQuery ||
        workflow.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        workflow.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        workflow.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      // Status filter
      const matchesStatus = statusFilter === 'all' ||
        (statusFilter === 'active' && workflow.isActive) ||
        (statusFilter === 'inactive' && !workflow.isActive) ||
        (statusFilter === 'draft' && !workflow.isActive);

      // Category filter
      const matchesCategory = categoryFilter === 'all' || workflow.category === categoryFilter;

      // Tag filter
      const matchesTags = selectedTags.length === 0 ||
        selectedTags.every(tag => workflow.tags?.includes(tag));

      return matchesSearch && matchesStatus && matchesCategory && matchesTags;
    });

    // Sort workflows
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'updated-desc':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case 'updated-asc':
          return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'category':
          return (a.category || '').localeCompare(b.category || '');
        default:
          return 0;
      }
    });

    return filtered;
  }, [workflows, searchQuery, sortBy, statusFilter, categoryFilter, selectedTags]);

  // Update parent component with filtered results
  React.useEffect(() => {
    onWorkflowsFiltered(filteredWorkflows);
  }, [filteredWorkflows, onWorkflowsFiltered]);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSortBy('updated-desc');
    setStatusFilter('all');
    setCategoryFilter('all');
    setSelectedTags([]);
  };

  const activeWorkflows = workflows.filter(w => w.isActive).length;
  const draftWorkflows = workflows.filter(w => !w.isActive).length;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
      {/* Search and Primary Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search workflows..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Sort */}
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full lg:w-48">
            <SortDesc className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="updated-desc">
              <div className="flex items-center gap-2">
                <SortDesc className="w-4 h-4" />
                Recently Updated
              </div>
            </SelectItem>
            <SelectItem value="updated-asc">
              <div className="flex items-center gap-2">
                <SortAsc className="w-4 h-4" />
                Oldest First
              </div>
            </SelectItem>
            <SelectItem value="name-asc">Name A-Z</SelectItem>
            <SelectItem value="name-desc">Name Z-A</SelectItem>
            <SelectItem value="category">Category</SelectItem>
          </SelectContent>
        </Select>

        {/* Status Filter */}
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full lg:w-40">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>

        {/* Category Filter */}
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full lg:w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.filter(category => category !== undefined).map((category) => (
              <SelectItem key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tag Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-gray-700 mr-2">Filter by tags:</span>
        {allTags.slice(0, 8).map((tag) => (
          <Badge
            key={tag}
            variant={selectedTags.includes(tag) ? "default" : "secondary"}
            className="cursor-pointer hover:bg-gray-200 transition-colors"
            onClick={() => toggleTag(tag)}
          >
            {tag}
            {selectedTags.includes(tag) && <X className="w-3 h-3 ml-1" />}
          </Badge>
        ))}
        {allTags.length > 8 && (
          <Badge variant="outline" className="cursor-pointer">
            +{allTags.length - 8} more
          </Badge>
        )}
        {(searchQuery || statusFilter !== 'all' || categoryFilter !== 'all' || selectedTags.length > 0) && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-xs">
            Clear all filters
          </Button>
        )}
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between text-sm text-gray-600 border-t pt-3">
        <span>Showing {filteredWorkflows.length} of {workflows.length} workflows</span>
        <div className="flex items-center gap-4">
          <span>Active: {activeWorkflows}</span>
          <span>Draft: {draftWorkflows}</span>
        </div>
      </div>

      {/* Pagination Controls */}
      {totalCount > 0 && (
        <div className="flex items-center justify-between border-t pt-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Show</span>
            <Select
              value={pageSize.toString()}
              onValueChange={(value) => onPageSizeChange?.(parseInt(value))}
            >
              <SelectTrigger className="w-20 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span>per page</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">
              Page {currentPage} of {Math.ceil(totalCount / pageSize)}
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange?.(currentPage - 1)}
                disabled={currentPage <= 1}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange?.(currentPage + 1)}
                disabled={currentPage >= Math.ceil(totalCount / pageSize)}
                className="h-8 w-8 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}