'use client'

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Trash2, Loader2, Search, AlertTriangle } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { findOrphanedMedia, findDuplicateMedia, cleanMedia } from '../clean-media-actions';
import { useRouter } from 'next/navigation';

export default function CleanMediaButton() {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isCleaning, setIsCleaning] = useState(false);

    const [orphanedCount, setOrphanedCount] = useState(0);
    const [duplicateCount, setDuplicateCount] = useState(0);

    const [cleanOrphaned, setCleanOrphaned] = useState(true);
    const [cleanDuplicates, setCleanDuplicates] = useState(true);

    const handleScan = async () => {
        setIsScanning(true);
        try {
            const [orphaned, duplicates] = await Promise.all([
                findOrphanedMedia(),
                findDuplicateMedia(),
            ]);

            setOrphanedCount(orphaned.orphanedIds?.length || 0);

            // Count total duplicate files (excluding the first in each group)
            const totalDuplicates = duplicates.duplicateGroups?.reduce(
                (acc, group) => acc + group.ids.length - 1,
                0
            ) || 0;
            setDuplicateCount(totalDuplicates);

            if (orphaned.error) toast.error(orphaned.error);
            if (duplicates.error) toast.error(duplicates.error);

        } catch (error) {
            toast.error('Failed to scan media library');
        } finally {
            setIsScanning(false);
        }
    };

    const handleClean = async () => {
        setIsCleaning(true);
        try {
            const result = await cleanMedia({
                cleanOrphaned,
                cleanDuplicates,
                dryRun: false,
            });

            if (result.errors.length > 0) {
                toast.error(result.errors.join(', '));
            } else {
                toast.success(`Cleaned ${result.deletedIds.length} media files`);
                setOrphanedCount(0);
                setDuplicateCount(0);
                router.refresh();
            }
        } catch (error) {
            toast.error('Failed to clean media');
        } finally {
            setIsCleaning(false);
            setShowConfirm(false);
            setIsOpen(false);
        }
    };

    const totalToClean =
        (cleanOrphaned ? orphanedCount : 0) +
        (cleanDuplicates ? duplicateCount : 0);

    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                        <Trash2 className="h-4 w-4" />
                        <span className="hidden sm:inline">Clean Media</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Trash2 className="h-5 w-5" />
                            Clean Media Library
                        </DialogTitle>
                        <DialogDescription>
                            Scan and remove orphaned or duplicate media files to free up storage.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        {/* Scan Button */}
                        <Button
                            onClick={handleScan}
                            disabled={isScanning}
                            className="w-full"
                            variant="outline"
                        >
                            {isScanning ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Scanning...
                                </>
                            ) : (
                                <>
                                    <Search className="mr-2 h-4 w-4" />
                                    Scan Media Library
                                </>
                            )}
                        </Button>

                        {/* Results */}
                        {(orphanedCount > 0 || duplicateCount > 0) && (
                            <div className="space-y-3 rounded-lg border p-4 bg-muted/50">
                                <h4 className="font-medium text-sm">Scan Results:</h4>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="orphaned"
                                            checked={cleanOrphaned}
                                            onCheckedChange={(checked) => setCleanOrphaned(checked as boolean)}
                                        />
                                        <label htmlFor="orphaned" className="text-sm">
                                            Orphaned files
                                        </label>
                                    </div>
                                    <Badge variant={orphanedCount > 0 ? "destructive" : "secondary"}>
                                        {orphanedCount}
                                    </Badge>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="duplicates"
                                            checked={cleanDuplicates}
                                            onCheckedChange={(checked) => setCleanDuplicates(checked as boolean)}
                                        />
                                        <label htmlFor="duplicates" className="text-sm">
                                            Duplicate files
                                        </label>
                                    </div>
                                    <Badge variant={duplicateCount > 0 ? "destructive" : "secondary"}>
                                        {duplicateCount}
                                    </Badge>
                                </div>

                                <div className="pt-2 border-t">
                                    <div className="flex items-center justify-between text-sm font-medium">
                                        <span>Total to clean:</span>
                                        <span className="text-destructive">{totalToClean} files</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {orphanedCount === 0 && duplicateCount === 0 && !isScanning && (
                            <div className="text-center py-4 text-muted-foreground text-sm">
                                Click "Scan" to find orphaned and duplicate media.
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={totalToClean === 0 || isScanning}
                            onClick={() => setShowConfirm(true)}
                        >
                            Clean {totalToClean > 0 && `(${totalToClean})`}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Confirm Dialog */}
            <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                            <AlertTriangle className="h-5 w-5" />
                            Confirm Deletion
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            You are about to permanently delete <strong>{totalToClean}</strong> media files.
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isCleaning}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleClean}
                            disabled={isCleaning}
                            className="bg-destructive hover:bg-destructive/90"
                        >
                            {isCleaning ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                'Delete Files'
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
