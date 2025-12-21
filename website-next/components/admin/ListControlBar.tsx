'use client'

import React, { useState } from 'react';
import { LayoutGrid, List, Filter, X, SlidersHorizontal, Search } from 'lucide-react';
import { Button } from "@/components/ui/button";
import SearchInput from "@/components/admin/SearchInput";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

interface FilterOption {
    value: string;
    label: string;
}

interface SortOption {
    value: string;
    label: string;
}

interface ListControlBarProps {
    // Search
    searchPlaceholder?: string;

    // Filter
    filterOptions?: FilterOption[];
    filterLabel?: string;
    filterParamName?: string;

    // Sort
    sortOptions?: SortOption[];
    defaultSort?: string;

    // View mode
    showViewMode?: boolean;
    viewMode?: 'grid' | 'table';
    onViewModeChange?: (mode: 'grid' | 'table') => void;

    // Bulk actions
    selectedCount?: number;
    onClearSelection?: () => void;
    onBulkDelete?: () => void;

    // Additional actions
    children?: React.ReactNode;
}

export default function ListControlBar({
    searchPlaceholder = "Search...",
    filterOptions,
    filterLabel = "Filter",
    filterParamName = "type",
    sortOptions,
    defaultSort = "order",
    showViewMode = true,
    viewMode = 'grid',
    onViewModeChange,
    selectedCount = 0,
    onClearSelection,
    onBulkDelete,
    children,
}: ListControlBarProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    const currentFilter = searchParams.get(filterParamName) || '';
    const currentSort = searchParams.get('sort') || defaultSort;
    const currentQuery = searchParams.get('query') || '';

    const handleFilterChange = (value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value === 'all' || !value) {
            params.delete(filterParamName);
        } else {
            params.set(filterParamName, value);
        }
        params.set('page', '1');
        router.push(`?${params.toString()}`);
    };

    const handleSortChange = (value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('sort', value);
        router.push(`?${params.toString()}`);
    };

    const clearAllFilters = () => {
        router.push(`?`);
    };

    const hasActiveFilters = currentFilter || currentQuery;
    const activeFilterCount = (currentFilter ? 1 : 0) + (currentQuery ? 1 : 0);

    // Bulk Actions Bar - Full width when items selected
    if (selectedCount > 0) {
        return (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 sm:p-4 bg-muted/50 rounded-lg border">
                <span className="text-sm text-muted-foreground">
                    <span className="font-medium">{selectedCount}</span> selected
                </span>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={onClearSelection}>
                        <X className="w-4 h-4 sm:mr-2" />
                        <span className="hidden sm:inline">Clear</span>
                    </Button>
                    {onBulkDelete && (
                        <Button variant="destructive" size="sm" onClick={onBulkDelete}>
                            Delete
                        </Button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border shadow-sm">
            {/* Mobile Layout */}
            <div className="flex md:hidden flex-col gap-3 p-3">
                {/* Row 1: Search + Filter button */}
                <div className="flex gap-2">
                    <div className="flex-1">
                        <SearchInput placeholder={searchPlaceholder} />
                    </div>

                    {/* Mobile filter sheet trigger */}
                    {(filterOptions?.length || sortOptions?.length) && (
                        <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                            <SheetTrigger asChild>
                                <Button variant="outline" size="icon" className="relative shrink-0">
                                    <SlidersHorizontal className="h-4 w-4" />
                                    {activeFilterCount > 0 && (
                                        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[10px] text-primary-foreground flex items-center justify-center">
                                            {activeFilterCount}
                                        </span>
                                    )}
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="bottom" className="h-auto max-h-[80vh]">
                                <SheetHeader className="pb-4">
                                    <SheetTitle>Filters & Sort</SheetTitle>
                                    <SheetDescription>
                                        Adjust filters and sorting options
                                    </SheetDescription>
                                </SheetHeader>

                                <div className="space-y-4 pb-6">
                                    {/* Filter options in sheet */}
                                    {filterOptions && filterOptions.length > 0 && (
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">{filterLabel}</label>
                                            <Select value={currentFilter || 'all'} onValueChange={(v) => { handleFilterChange(v); setMobileFiltersOpen(false); }}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder={`All ${filterLabel}s`} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All {filterLabel}s</SelectItem>
                                                    {filterOptions.map(option => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}

                                    {/* Sort options in sheet */}
                                    {sortOptions && sortOptions.length > 0 && (
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Sort by</label>
                                            <Select value={currentSort} onValueChange={(v) => { handleSortChange(v); setMobileFiltersOpen(false); }}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Sort by" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {sortOptions.map(option => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}

                                    {/* Clear filters */}
                                    {hasActiveFilters && (
                                        <Button variant="outline" className="w-full" onClick={() => { clearAllFilters(); setMobileFiltersOpen(false); }}>
                                            <X className="w-4 h-4 mr-2" />
                                            Clear all filters
                                        </Button>
                                    )}
                                </div>
                            </SheetContent>
                        </Sheet>
                    )}
                </div>

                {/* Row 2: View toggle + Actions */}
                <div className="flex items-center justify-between">
                    {/* View mode toggles */}
                    {showViewMode && onViewModeChange && (
                        <div className="flex border rounded-md">
                            <Button
                                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                                size="sm"
                                className="h-8 px-3 rounded-r-none"
                                onClick={() => onViewModeChange('grid')}
                            >
                                <LayoutGrid className="h-4 w-4" />
                            </Button>
                            <Button
                                variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                                size="sm"
                                className="h-8 px-3 rounded-l-none"
                                onClick={() => onViewModeChange('table')}
                            >
                                <List className="h-4 w-4" />
                            </Button>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                        {children}
                    </div>
                </div>

                {/* Active filter badges */}
                {hasActiveFilters && (
                    <div className="flex flex-wrap gap-2">
                        {currentFilter && (
                            <Badge variant="secondary" className="text-xs">
                                {filterLabel}: {filterOptions?.find(o => o.value === currentFilter)?.label || currentFilter}
                                <button onClick={() => handleFilterChange('all')} className="ml-1">
                                    <X className="h-3 w-3" />
                                </button>
                            </Badge>
                        )}
                    </div>
                )}
            </div>

            {/* Desktop/Tablet Layout */}
            <div className="hidden md:flex flex-row gap-4 justify-between items-center p-4">
                {/* Left side: Search + Filters */}
                <div className="flex flex-wrap gap-2 flex-1">
                    <div className="w-64">
                        <SearchInput placeholder={searchPlaceholder} />
                    </div>

                    {/* Filter dropdown */}
                    {filterOptions && filterOptions.length > 0 && (
                        <Select value={currentFilter || 'all'} onValueChange={handleFilterChange}>
                            <SelectTrigger className="w-[150px]">
                                <Filter className="w-4 h-4 mr-2" />
                                <SelectValue placeholder={filterLabel} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All {filterLabel}s</SelectItem>
                                {filterOptions.map(option => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}

                    {/* Sort dropdown */}
                    {sortOptions && sortOptions.length > 0 && (
                        <Select value={currentSort} onValueChange={handleSortChange}>
                            <SelectTrigger className="w-[160px]">
                                <SelectValue placeholder="Sort by" />
                            </SelectTrigger>
                            <SelectContent>
                                {sortOptions.map(option => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}

                    {/* Clear filters */}
                    {hasActiveFilters && (
                        <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                            <X className="w-4 h-4 mr-1" />
                            Clear
                        </Button>
                    )}
                </div>

                {/* Right side: View toggle + Actions */}
                <div className="flex gap-2 items-center shrink-0">
                    {/* View mode toggles */}
                    {showViewMode && onViewModeChange && (
                        <div className="flex border rounded-md">
                            <Button
                                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                                size="icon"
                                className="h-9 w-9 rounded-r-none"
                                onClick={() => onViewModeChange('grid')}
                            >
                                <LayoutGrid className="h-4 w-4" />
                            </Button>
                            <Button
                                variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                                size="icon"
                                className="h-9 w-9 rounded-l-none"
                                onClick={() => onViewModeChange('table')}
                            >
                                <List className="h-4 w-4" />
                            </Button>
                        </div>
                    )}

                    {/* Additional actions */}
                    {children}
                </div>
            </div>
        </div>
    );
}
