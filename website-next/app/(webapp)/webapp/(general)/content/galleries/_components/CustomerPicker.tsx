'use client'

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check, ChevronsUpDown, X, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CustomerPickerProps {
    value?: string | { id: string; fullName?: string; phone?: string; email?: string };
    onSelect: (customerId: string | null) => void;
    placeholder?: string;
}

interface CustomerOption {
    id: string;
    fullName: string;
    phone: string;
    email?: string;
}

export default function CustomerPicker({ value, onSelect, placeholder = "Select customer..." }: CustomerPickerProps) {
    const [open, setOpen] = useState(false);
    const [customers, setCustomers] = useState<CustomerOption[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Extract current value
    const currentId = typeof value === 'object' && value !== null ? value.id : value;
    const currentDisplay = typeof value === 'object' && value !== null
        ? `${value.fullName || 'Unknown'} - ${value.phone || value.email || ''}`
        : null;

    // Fetch customers on open
    useEffect(() => {
        if (open && customers.length === 0) {
            fetchCustomers();
        }
    }, [open]);

    const fetchCustomers = async (query?: string) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                limit: '50',
                sort: '-createdAt',
                depth: '0',
            });

            // Search by name, phone, or email
            if (query) {
                params.append('where[or][0][fullName][contains]', query);
                params.append('where[or][1][phone][contains]', query);
                params.append('where[or][2][email][contains]', query);
            }

            const res = await fetch(`/api/customers?${params}`);
            const data = await res.json();

            const mappedCustomers = (data.docs || []).map((c: any) => ({
                id: c.id,
                fullName: c.fullName || 'Unknown',
                phone: c.phone || '',
                email: c.email || '',
            }));

            setCustomers(mappedCustomers);
        } catch (error) {
            console.error('Failed to fetch customers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (query: string) => {
        setSearchQuery(query);
        if (query.length >= 2) {
            fetchCustomers(query);
        }
    };

    const selectedCustomer = customers.find(c => c.id === currentId) || (currentId && currentDisplay ? { id: currentId, fullName: currentDisplay, phone: '', email: '' } : null);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between font-normal"
                >
                    {selectedCustomer ? (
                        <span className="truncate flex items-center gap-2">
                            <User className="h-4 w-4 opacity-50" />
                            {selectedCustomer.fullName}
                            {selectedCustomer.phone && <span className="text-muted-foreground text-xs">({selectedCustomer.phone})</span>}
                        </span>
                    ) : (
                        <span className="text-muted-foreground">{placeholder}</span>
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[400px] p-0" align="start">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder="Search by name, phone, or email..."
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
                                <CommandEmpty>No customer found. Try searching by name or phone.</CommandEmpty>
                                <CommandGroup>
                                    {customers.map((customer) => (
                                        <CommandItem
                                            key={customer.id}
                                            value={customer.id}
                                            onSelect={() => {
                                                onSelect(customer.id);
                                                setOpen(false);
                                            }}
                                        >
                                            <Check
                                                className={cn(
                                                    "mr-2 h-4 w-4 shrink-0",
                                                    currentId === customer.id ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                            <div className="flex flex-col min-w-0">
                                                <span className="font-medium truncate">{customer.fullName}</span>
                                                <span className="text-xs text-muted-foreground truncate">
                                                    {customer.phone}
                                                    {customer.email && ` • ${customer.email}`}
                                                </span>
                                            </div>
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
