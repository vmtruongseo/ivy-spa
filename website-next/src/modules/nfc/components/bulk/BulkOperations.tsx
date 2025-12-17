'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { ChevronDown, Printer, Lock, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface BulkOperationsProps {
    selectedIds: string[];
    onClearSelection: () => void;
    onPrint?: (ids: string[]) => void;
    onStatusChange?: (ids: string[], status: string) => void;
    onDelete?: (ids: string[]) => void;
}

export function BulkOperations({ 
    selectedIds, 
    onClearSelection, 
    onPrint, 
    onStatusChange, 
    onDelete 
}: BulkOperationsProps) {
    if (selectedIds.length === 0) return null;

    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-white border border-gray-200 shadow-lg rounded-lg p-2 flex items-center gap-4 z-50 animate-in slide-in-from-bottom-4">
            <div className="flex items-center gap-2 px-2 border-r border-gray-200">
                <span className="font-bold text-[#0ABAB5]">{selectedIds.length}</span>
                <span className="text-sm text-gray-600">selected</span>
            </div>

            <div className="flex items-center gap-2">
                {onPrint && (
                    <Button variant="outline" size="sm" onClick={() => onPrint(selectedIds)}>
                        <Printer className="w-4 h-4 mr-2" />
                        Print
                    </Button>
                )}

                {onStatusChange && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                                <Lock className="w-4 h-4 mr-2" />
                                Status
                                <ChevronDown className="w-4 h-4 ml-2" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => onStatusChange(selectedIds, 'active')}>
                                Set Active
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onStatusChange(selectedIds, 'locked')}>
                                Lock Cards
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onStatusChange(selectedIds, 'lost')}>
                                Mark Lost
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}

                {onDelete && (
                    <Button variant="destructive" size="sm" onClick={() => onDelete(selectedIds)}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                    </Button>
                )}
            </div>

            <Button variant="ghost" size="sm" onClick={onClearSelection}>
                Cancel
            </Button>
        </div>
    );
}

