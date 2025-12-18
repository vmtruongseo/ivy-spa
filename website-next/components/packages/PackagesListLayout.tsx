'use client';

import React, { useState } from 'react';
import { Package } from '@/payload-types';
import { PackageCard } from './PackageCard';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface PackagesListLayoutProps {
    heading?: string;
    subheading?: string;
    packages: Package[];
}

export function PackagesListLayout({ heading, subheading, packages }: PackagesListLayoutProps) {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    const toggleSelectAll = () => {
        if (selectedIds.length === packages.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(packages.map(p => p.id));
        }
    };

    const toggleSelectOne = (id: string) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(prev => prev.filter(item => item !== id));
        } else {
            setSelectedIds(prev => [...prev, id]);
        }
    };

    const handleBulkDelete = () => {
        if (!confirm(`Are you sure you want to delete ${selectedIds.length} packages?`)) return;
        toast.success(`Deleted ${selectedIds.length} packages (Simulated)`);
        setSelectedIds([]);
    };

    return (
        <section className="py-20 bg-background min-h-screen">
            <Container>
                <div className="text-center mb-12">
                    <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4">
                        {heading || 'Gói Dịch Vụ Đặc Biệt'}
                    </h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        {subheading || 'Tiết kiệm hơn với các gói liệu trình kết hợp'}
                    </p>
                </div>

                {/* Bulk Action Controls */}
                <div className="mb-8 flex flex-col md:flex-row justify-end gap-4">
                    {/* Select All Button */}
                    <Button
                        variant={selectedIds.length > 0 ? "default" : "outline"}
                        size="sm"
                        onClick={toggleSelectAll}
                        className={cn("gap-2", selectedIds.length > 0 ? "bg-primary text-primary-foreground" : "")}
                    >
                        {selectedIds.length > 0 ? (selectedIds.length === packages.length ? 'Deselect All' : 'Select All') : 'Select All'}
                    </Button>

                    {/* Toolbar */}
                    {selectedIds.length > 0 && (
                        <div className="flex items-center gap-3 animate-in fade-in slide-in-from-top-2 bg-card px-4 py-2 rounded-lg shadow-sm border">
                            <span className="text-sm font-medium text-primary">
                                {selectedIds.length} Selected
                            </span>
                            <div className="h-4 w-[1px] bg-muted-foreground/20" />
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={handleBulkDelete}
                                className="h-8"
                            >
                                Delete Selected
                            </Button>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {packages && packages.length > 0 ? (
                        packages.map((pkg) => (
                            <PackageCard
                                key={pkg.id}
                                pkg={pkg}
                                selectable={true}
                                selected={selectedIds.includes(pkg.id)}
                                onSelect={() => toggleSelectOne(pkg.id)}
                            />
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12 text-muted-foreground">
                            Currently no packages available.
                        </div>
                    )}
                </div>
            </Container>
        </section>
    );
}
