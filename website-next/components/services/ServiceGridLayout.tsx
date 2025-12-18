'use client';

import React, { useState } from 'react';
import { ServiceCard } from './ServiceCard';
import { Service } from '@/types/service';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface ServiceGridLayoutProps {
    heading?: string;
    description?: string;
    services: Service[];
    currency?: string;
    locale?: string;
}

export function ServiceGridLayout({ heading, description, services, currency = 'USD', locale = 'en-US' }: ServiceGridLayoutProps) {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    // Extract unique categories from services
    const categories = React.useMemo(() => {
        const cats = new Set<string>();
        services.forEach(s => {
            if (s.category && typeof s.category === 'object' && 'name' in s.category) {
                // specific logic depending on how category is populated (localized or string)
                const catName = (s.category as any).name?.en || (s.category as any).name || 'Other';
                cats.add(catName);
            }
        });
        return Array.from(cats).sort();
    }, [services]);

    const filteredServices = services.filter(service => {
        if (selectedCategory === 'all') return true;
        const catName = (service.category as any)?.name?.en || (service.category as any)?.name || 'Other';
        return catName === selectedCategory;
    });

    const toggleSelectAll = () => {
        if (selectedIds.length === filteredServices.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredServices.map(s => s.id));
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
        if (!confirm(`Are you sure you want to delete ${selectedIds.length} services?`)) return;
        toast.success(`Deleted ${selectedIds.length} services (Simulated)`);
        setSelectedIds([]);
    };

    return (
        <section className="py-16 md:py-24 bg-ivy-bg min-h-screen">
            <div className="container">
                {heading && <h2 className="font-playfair text-3xl md:text-4xl font-bold text-center mb-4">{heading}</h2>}
                {description && <p className="text-center text-gray-600 max-w-2xl mx-auto mb-12">{description}</p>}

                {/* Controls Bar */}
                <div className="mb-8 flex flex-col md:flex-row justify-between items-center gap-4">

                    {/* Filter (Left) */}
                    <div className="w-full md:w-[200px]">
                        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by Category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                {categories.map(cat => (
                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Bulk Actions (Right) */}
                    <div className="flex items-center gap-4">
                        {/* Toolbar */}
                        {selectedIds.length > 0 && (
                            <div className="flex items-center gap-3 animate-in fade-in slide-in-from-top-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100">
                                <span className="text-sm font-medium text-ivy-primary">
                                    {selectedIds.length} Selected
                                </span>
                                <div className="h-4 w-[1px] bg-gray-200" />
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

                        {/* Select All Button */}
                        <Button
                            variant={selectedIds.length > 0 ? "default" : "outline"}
                            size="sm"
                            onClick={toggleSelectAll}
                            className={cn("gap-2", selectedIds.length > 0 ? "bg-ivy-primary text-white" : "")}
                        >
                            {selectedIds.length > 0 ? (selectedIds.length === filteredServices.length ? 'Deselect All' : 'Select All') : 'Select All'}
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredServices.map((service, index) => (
                        <ServiceCard
                            key={service.id || index}
                            service={service}
                            selectable={true}
                            selected={selectedIds.includes(service.id)}
                            onSelect={() => toggleSelectOne(service.id)}
                            currency={currency}
                            locale={locale}
                        />
                    ))}
                </div>

                {filteredServices.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        No services found in this category.
                    </div>
                )}
            </div>
        </section>
    );
}
