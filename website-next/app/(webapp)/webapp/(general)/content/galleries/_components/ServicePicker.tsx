'use client'

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check, ChevronsUpDown, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ServicePickerProps {
    value?: string | { id: string; name?: string | { vi?: string; en?: string } };
    onSelect: (serviceId: string | null) => void;
    placeholder?: string;
}

interface ServiceOption {
    id: string;
    name: string;
}

export default function ServicePicker({ value, onSelect, placeholder = "Select service..." }: ServicePickerProps) {
    const [open, setOpen] = useState(false);
    const [services, setServices] = useState<ServiceOption[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Extract current value
    const currentId = typeof value === 'object' && value !== null ? value.id : value;
    const currentName = typeof value === 'object' && value !== null && value.name
        ? (typeof value.name === 'object' ? value.name.vi || value.name.en : value.name)
        : null;

    // Fetch services on open
    useEffect(() => {
        if (open && services.length === 0) {
            fetchServices();
        }
    }, [open]);

    const fetchServices = async (query?: string) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                limit: '50',
                sort: 'name',
                depth: '0',
            });
            if (query) {
                params.append('where[name][contains]', query);
            }
            params.append('where[status][equals]', 'active');

            const res = await fetch(`/api/services?${params}`);
            const data = await res.json();

            const mappedServices = (data.docs || []).map((s: any) => ({
                id: s.id,
                name: typeof s.name === 'object' ? (s.name.vi || s.name.en || s.id) : (s.name || s.id),
            }));

            setServices(mappedServices);
        } catch (error) {
            console.error('Failed to fetch services:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (query: string) => {
        setSearchQuery(query);
        if (query.length >= 2) {
            fetchServices(query);
        }
    };

    const selectedService = services.find(s => s.id === currentId) || (currentId && currentName ? { id: currentId, name: currentName } : null);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between font-normal"
                >
                    {selectedService ? (
                        <span className="truncate">{selectedService.name}</span>
                    ) : (
                        <span className="text-muted-foreground">{placeholder}</span>
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[400px] p-0" align="start">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder="Search by service name..."
                        value={searchQuery}
                        onValueChange={handleSearch}
                    />
                    <CommandList>
                        {loading ? (
                            <div className="py-6 text-center text-sm text-muted-foreground">
                                Loading...
                            </div>
                        ) : (
                            <>
                                <CommandEmpty>No service found.</CommandEmpty>
                                <CommandGroup>
                                    {services.map((service) => (
                                        <CommandItem
                                            key={service.id}
                                            value={service.id}
                                            onSelect={() => {
                                                onSelect(service.id);
                                                setOpen(false);
                                            }}
                                        >
                                            <Check
                                                className={cn(
                                                    "mr-2 h-4 w-4",
                                                    currentId === service.id ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                            {service.name}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </>
                        )}
                    </CommandList>
                </Command>
                {currentId && (
                    <div className="border-t p-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-full text-destructive hover:text-destructive"
                            onClick={() => {
                                onSelect(null);
                                setOpen(false);
                            }}
                        >
                            <X className="mr-2 h-4 w-4" />
                            Clear selection
                        </Button>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
}
