import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Search } from 'lucide-react';

interface Option {
    id: string;
    label: string;
}

interface BulkAssignmentDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (selectedIds: string[]) => void;
    title: string;
    description?: string;
    options: Option[];
    isLoading?: boolean;
}

export function BulkAssignmentDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    options,
    isLoading = false,
}: BulkAssignmentDialogProps) {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredOptions = options.filter(option =>
        String(option.label || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleToggle = (id: string, checked: boolean) => {
        if (checked) {
            setSelectedIds(prev => [...prev, id]);
        } else {
            setSelectedIds(prev => prev.filter(item => item !== id));
        }
    };

    const handleSelectAll = () => {
        if (selectedIds.length === filteredOptions.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredOptions.map(o => o.id));
        }
    };

    const handleConfirm = () => {
        onConfirm(selectedIds);
    };

    // Reset state when dialog opens/closes
    React.useEffect(() => {
        if (isOpen) {
            setSelectedIds([]);
            setSearchQuery('');
        }
    }, [isOpen]);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {description && <DialogDescription>{description}</DialogDescription>}
                </DialogHeader>

                <div className="py-4">
                    <div className="relative mb-4">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                        <Input
                            placeholder="Search items..."
                            className="pl-8"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center space-x-2 mb-2 px-1">
                        <Checkbox
                            id="select-all"
                            checked={filteredOptions.length > 0 && selectedIds.length === filteredOptions.length}
                            onCheckedChange={handleSelectAll}
                        />
                        <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                            Select All
                        </label>
                        <span className="text-xs text-muted-foreground ml-auto">
                            {selectedIds.length} selected
                        </span>
                    </div>

                    <ScrollArea className="h-[200px] w-full rounded-md border p-2">
                        <div className="space-y-2">
                            {filteredOptions.length > 0 ? (
                                filteredOptions.map((option) => (
                                    <div key={option.id} className="flex items-center space-x-2 p-1 hover:bg-slate-50 rounded">
                                        <Checkbox
                                            id={`option-${option.id}`}
                                            checked={selectedIds.includes(option.id)}
                                            onCheckedChange={(checked) => handleToggle(option.id, checked as boolean)}
                                        />
                                        <label
                                            htmlFor={`option-${option.id}`}
                                            className="text-sm cursor-pointer flex-1"
                                        >
                                            {option.label}
                                        </label>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center text-muted-foreground text-sm py-8">
                                    No items found.
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button onClick={handleConfirm} disabled={isLoading || selectedIds.length === 0}>
                        {isLoading ? "Saving..." : "Apply Selection"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
