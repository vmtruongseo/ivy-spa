'use client'

import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

interface ListPaginationProps {
    totalPages: number;
    currentPage: number;
    totalItems: number;
    itemsPerPage: number;
    showingCount: number;
}

const PER_PAGE_OPTIONS = [10, 25, 50, 100];

export default function ListPagination({
    totalPages,
    currentPage,
    totalItems,
    itemsPerPage,
    showingCount,
}: ListPaginationProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const handlePageChange = (page: number) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set('page', page.toString())
        router.push(`?${params.toString()}`)
    }

    const handlePerPageChange = (value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value === 'all') {
            params.set('limit', 'all')
            params.delete('page')
        } else {
            params.set('limit', value)
            params.set('page', '1')
        }
        router.push(`?${params.toString()}`)
    }

    const isShowAll = searchParams.get('limit') === 'all';
    const startItem = isShowAll ? 1 : (currentPage - 1) * itemsPerPage + 1;
    const endItem = isShowAll ? totalItems : Math.min(currentPage * itemsPerPage, totalItems);

    // Don't show pagination if no items
    if (totalItems === 0) return null;

    return (
        <div className="flex flex-col gap-4 py-4 border-t">
            {/* Mobile: Stacked layout */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

                {/* Items info - always visible */}
                <div className="text-sm text-muted-foreground text-center sm:text-left">
                    <span className="hidden sm:inline">Showing </span>
                    <span className="font-medium">{startItem}-{endItem}</span>
                    <span className="hidden sm:inline"> of </span>
                    <span className="sm:hidden">/</span>
                    <span className="font-medium">{totalItems}</span>
                    <span className="hidden sm:inline"> items</span>
                </div>

                {/* Controls wrapper */}
                <div className="flex flex-wrap items-center justify-center gap-3">

                    {/* Items per page - simplified on mobile */}
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground hidden sm:inline whitespace-nowrap">Per page:</span>
                        <Select
                            value={isShowAll ? 'all' : itemsPerPage.toString()}
                            onValueChange={handlePerPageChange}
                        >
                            <SelectTrigger className="w-[70px] h-8 text-xs sm:text-sm">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {PER_PAGE_OPTIONS.map(option => (
                                    <SelectItem key={option} value={option.toString()}>
                                        {option}
                                    </SelectItem>
                                ))}
                                <SelectItem value="all">All</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Page navigation - responsive */}
                    {!isShowAll && totalPages > 1 && (
                        <div className="flex items-center gap-1">
                            {/* First page - hidden on mobile */}
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 hidden sm:flex"
                                onClick={() => handlePageChange(1)}
                                disabled={currentPage <= 1}
                            >
                                <ChevronsLeft className="h-4 w-4" />
                            </Button>

                            {/* Previous page */}
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage <= 1}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>

                            {/* Page indicator - simplified on mobile */}
                            <div className="flex items-center gap-1 min-w-[60px] justify-center">
                                <span className="text-sm font-medium">{currentPage}</span>
                                <span className="text-sm text-muted-foreground">/</span>
                                <span className="text-sm text-muted-foreground">{totalPages}</span>
                            </div>

                            {/* Page number buttons - only on larger screens */}
                            <div className="hidden md:flex items-center gap-1">
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let pageNum: number;
                                    if (totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (currentPage <= 3) {
                                        pageNum = i + 1;
                                    } else if (currentPage >= totalPages - 2) {
                                        pageNum = totalPages - 4 + i;
                                    } else {
                                        pageNum = currentPage - 2 + i;
                                    }

                                    if (pageNum < 1 || pageNum > totalPages) return null;

                                    return (
                                        <Button
                                            key={pageNum}
                                            variant={currentPage === pageNum ? "default" : "outline"}
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={() => handlePageChange(pageNum)}
                                        >
                                            {pageNum}
                                        </Button>
                                    );
                                })}
                            </div>

                            {/* Next page */}
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage >= totalPages}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>

                            {/* Last page - hidden on mobile */}
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 hidden sm:flex"
                                onClick={() => handlePageChange(totalPages)}
                                disabled={currentPage >= totalPages}
                            >
                                <ChevronsRight className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
