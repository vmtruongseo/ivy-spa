"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu"
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  LayoutGrid, 
  List, 
  MoreHorizontal,
  Trash2,
  CheckSquare
} from "lucide-react"

interface ControlBarProps {
  onSearch?: (query: string) => void
  onViewChange?: (view: 'grid' | 'list') => void
  currentView?: 'grid' | 'list'
  selectedCount?: number
  onBulkAction?: (action: string) => void
  sortOptions?: { label: string, value: string }[]
  onSortChange?: (value: string) => void
  filterOptions?: { label: string, value: string }[]
  onFilterChange?: (value: string) => void
  placeholder?: string
}

export function ControlBar({
  onSearch,
  onViewChange,
  currentView = 'list',
  selectedCount = 0,
  onBulkAction,
  sortOptions = [],
  onSortChange,
  filterOptions = [],
  onFilterChange,
  placeholder = "Search..."
}: ControlBarProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-background p-1 rounded-lg">
      <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={placeholder}
            className="pl-8 w-full"
            onChange={(e) => onSearch?.(e.target.value)}
          />
        </div>
        
        {filterOptions.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0">
                <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Filter by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {filterOptions.map((option) => (
                <DropdownMenuCheckboxItem 
                    key={option.value}
                    onCheckedChange={() => onFilterChange?.(option.value)}
                >
                  {option.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {sortOptions.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0">
                <ArrowUpDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {sortOptions.map((option) => (
                <DropdownMenuItem 
                    key={option.value}
                    onClick={() => onSortChange?.(option.value)}
                >
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        {selectedCount > 0 && (
          <div className="flex items-center gap-2 mr-2">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {selectedCount} selected
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm" className="gap-2">
                  <CheckSquare className="h-4 w-4" />
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onBulkAction?.('delete')} className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Selected
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkAction?.('archive')}>
                  Archive Selected
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        <div className="flex items-center border rounded-md bg-muted/50 p-1">
          <Button
            variant={currentView === 'grid' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={() => onViewChange?.('grid')}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={currentView === 'list' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={() => onViewChange?.('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
