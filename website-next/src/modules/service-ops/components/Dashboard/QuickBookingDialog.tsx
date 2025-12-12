'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown, Calendar as CalendarIcon, Search, UserPlus, Clock, Loader2 } from "lucide-react";
import { format, parse } from "date-fns";
import { vi } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import useSWR from 'swr';
import { toast } from "sonner";
import { useDebounce } from "../../../../hooks/use-debounce";
import { useSession } from "next-auth/react";

interface QuickBookingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialDate?: Date;
  initialTime?: string;
  initialStaffId?: string;
  staffList: any[];
  locations: any[];
  initialLocationId?: string;
}

export function QuickBookingDialog({ 
  isOpen, 
  onClose, 
  onSuccess, 
  initialDate, 
  initialTime, 
  initialStaffId, 
  staffList,
  locations,
  initialLocationId
}: QuickBookingDialogProps) {
  const { data: session } = useSession();
  
  // Auth Fetcher
  const fetcher = async (url: string) => {
    const headers: HeadersInit = {};
    // @ts-ignore
    if (session?.user?.payloadToken) {
      // @ts-ignore
      headers['Authorization'] = `JWT ${session.user.payloadToken}`;
    }
    const res = await fetch(url, { headers });
    if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to fetch");
    }
    return res.json();
  };

  // Form State
  const [date, setDate] = useState<Date | undefined>(initialDate);
  const [time, setTime] = useState<string>(initialTime || "09:00");
  const [staffId, setStaffId] = useState<string>(initialStaffId || "");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [customerId, setCustomerId] = useState<string>("");
  const [selectedCustomerObj, setSelectedCustomerObj] = useState<any>(null);
  const [locationId, setLocationId] = useState<string>(initialLocationId || (locations.length > 0 ? locations[0].id : ""));
  const [notes, setNotes] = useState<string>("");
  const [duration, setDuration] = useState<number>(60);
  
  // Create Customer State
  const [isCreateCustomerOpen, setIsCreateCustomerOpen] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);

  // Search State
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerOpen, setCustomerOpen] = useState(false);
  const debouncedCustomerSearch = useDebounce(customerSearch, 300);
  
  const [serviceOpen, setServiceOpen] = useState(false);
  
  // Data Fetching
  const { data: posItems } = useSWR('/api/pos/items', fetcher);
  // The API returns an array of items, filter for services
  const services = Array.isArray(posItems) 
    ? posItems.filter((item: any) => item.type === 'service') 
    : [];

  const { data: customerResults, isLoading: isLoadingCustomers, mutate: mutateCustomers } = useSWR(
    debouncedCustomerSearch ? `/api/globalsearch?q=${debouncedCustomerSearch}&context=admin&type=customer` : null,
    fetcher
  );
  const customers = customerResults?.results || [];

  // Reset form when opening
  useEffect(() => {
    if (isOpen) {
      setDate(initialDate || new Date());
      setTime(initialTime || "09:00");
      setStaffId(initialStaffId || "");
      setSelectedServiceIds([]);
      setCustomerId("");
      setSelectedCustomerObj(null);
      setNotes("");
      setCustomerSearch("");
      if (initialLocationId) setLocationId(initialLocationId);
    }
  }, [isOpen, initialDate, initialTime, initialStaffId, initialLocationId]);

  // Update duration when services change
  useEffect(() => {
    if (selectedServiceIds.length > 0) {
      const totalDuration = selectedServiceIds.reduce((acc, id) => {
        const service = services.find((s: any) => s.id === id);
        return acc + (service?.duration || 0);
      }, 0);
      setDuration(totalDuration || 60);
    } else {
      setDuration(60);
    }
  }, [selectedServiceIds, services]);

  const handleCreateCustomer = async () => {
    if (!newCustomerName || !newCustomerPhone) {
        toast.error("Name and Phone are required");
        return;
    }

    setIsCreatingCustomer(true);
    try {
        const headers: HeadersInit = { 'Content-Type': 'application/json' };
        // @ts-ignore
        if (session?.user?.payloadToken) {
            // @ts-ignore
            headers['Authorization'] = `JWT ${session.user.payloadToken}`;
        }

        const res = await fetch('/api/customers', {
            method: 'POST',
            headers,
            body: JSON.stringify({
                name: newCustomerName,
                phone: newCustomerPhone,
                status: 'active'
            })
        });

        if (!res.ok) throw new Error("Failed to create customer");
        
        const data = await res.json();
        const newCustomer = data.doc || data;
        
        toast.success("Customer created!");
        setCustomerId(newCustomer.id);
        setSelectedCustomerObj(newCustomer);
        setCustomerSearch(newCustomer.name); // This might trigger search, but we set ID already
        setIsCreateCustomerOpen(false);
        setCustomerOpen(false);
        setNewCustomerName("");
        setNewCustomerPhone("");
        
        // Optionally mutate SWR to include this new customer if we were searching
        // mutateCustomers(); 
    } catch (error) {
        console.error(error);
        toast.error("Failed to create customer");
    } finally {
        setIsCreatingCustomer(false);
    }
  };

  const handleSubmit = async () => {
    if (!date || !time || !selectedServiceIds.length || !customerId) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Combine date and time
    const [hours, minutes] = time.split(':').map(Number);
    const startTime = new Date(date);
    startTime.setHours(hours, minutes, 0, 0);

    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      // @ts-ignore
      if (session?.user?.payloadToken) {
        // @ts-ignore
        headers['Authorization'] = `JWT ${session.user.payloadToken}`;
      }

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          startTime: startTime.toISOString(),
          service: selectedServiceIds,
          customer: customerId,
          staff: staffId || undefined, // Optional
          notes,
          source: 'admin-calendar',
          location: locationId,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create booking');
      }

      toast.success("Booking created successfully");
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to create booking");
    }
  };

  const selectedServicesList = services.filter((s: any) => selectedServiceIds.includes(s.id));
  // Use stored object or find in current list (fallback)
  const selectedCustomer = selectedCustomerObj || customers.find((c: any) => c.id === customerId); 

  return (
    <>
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px] bg-white p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4 border-b border-gray-100">
          <DialogTitle className="font-playfair text-xl">Quick Booking</DialogTitle>
        </DialogHeader>
        
        <div className="p-6 space-y-4">
          {/* Location (if multiple) */}
          {locations.length > 1 && (
            <div className="space-y-2">
                <Label>Location</Label>
                <Select value={locationId} onValueChange={setLocationId}>
                    <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Select Location" />
                    </SelectTrigger>
                    <SelectContent>
                        {locations.map((loc: any) => (
                            <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          )}

          {/* Customer Selection */}
          <div className="space-y-2">
            <Label>Customer <span className="text-red-500">*</span></Label>
            <Popover open={customerOpen} onOpenChange={setCustomerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={customerOpen}
                  className="w-full justify-between bg-white"
                >
                  {selectedCustomer ? (
                    <div className="flex flex-col items-start text-left">
                        <span className="font-medium">{selectedCustomer.name}</span>
                        {selectedCustomer.phone && <span className="text-xs text-gray-500">{selectedCustomer.phone}</span>}
                    </div>
                  ) : (
                    <span className="text-gray-500">Search customer by name or phone...</span>
                  )}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] sm:w-[400px] p-0" align="start">
                <Command shouldFilter={false}>
                  <CommandInput 
                    placeholder="Search customer..." 
                    value={customerSearch}
                    onValueChange={setCustomerSearch}
                  />
                  <CommandList>
                    {isLoadingCustomers && (
                        <div className="py-6 text-center text-sm text-gray-500 flex items-center justify-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Searching...
                        </div>
                    )}
                    {!isLoadingCustomers && customers.length === 0 && debouncedCustomerSearch && (
                        <CommandEmpty>No customer found.</CommandEmpty>
                    )}
                    {!isLoadingCustomers && (
                        <CommandGroup heading="Customers">
                        {customers.map((customer: any) => (
                            <CommandItem
                            key={customer.id}
                            value={customer.id}
                            onSelect={() => {
                                setCustomerId(customer.id);
                                setSelectedCustomerObj(customer);
                                setCustomerOpen(false);
                            }}
                            className="flex items-center justify-between py-3"
                            >
                            <div>
                                <div className="font-medium">{customer.title || customer.name}</div>
                                <div className="text-xs text-gray-500">{customer.phone}</div>
                            </div>
                            {customerId === customer.id && (
                                <Check className="h-4 w-4 text-ivy-primary" />
                            )}
                            </CommandItem>
                        ))}
                        </CommandGroup>
                    )}
                    <div className="p-2 border-t border-gray-100">
                        <Button variant="ghost" className="w-full justify-start text-ivy-primary" onClick={() => setIsCreateCustomerOpen(true)}>
                            <UserPlus className="w-4 h-4 mr-2" />
                            Create new customer
                        </Button>
                    </div>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* Service Selection */}
          <div className="space-y-2">
            <Label>Services <span className="text-red-500">*</span></Label>
            <Popover open={serviceOpen} onOpenChange={setServiceOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={serviceOpen}
                  className="w-full justify-between bg-white h-auto min-h-[40px] py-2"
                >
                  {selectedServicesList.length > 0 ? (
                    <div className="flex flex-wrap gap-1 text-left">
                        {selectedServicesList.map((s: any) => (
                            <span key={s.id} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-md flex items-center">
                                {s.name}
                            </span>
                        ))}
                    </div>
                  ) : (
                    "Select services..."
                  )}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] sm:w-[400px] p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search service..." />
                  <CommandList>
                    <CommandEmpty>No service found.</CommandEmpty>
                    <CommandGroup>
                      {services.map((service: any) => {
                        const isSelected = selectedServiceIds.includes(service.id);
                        return (
                        <CommandItem
                          key={service.id}
                          value={service.name}
                          onSelect={() => {
                            if (isSelected) {
                                setSelectedServiceIds(prev => prev.filter(id => id !== service.id));
                            } else {
                                setSelectedServiceIds(prev => [...prev, service.id]);
                            }
                          }}
                        >
                          <div className={cn(
                              "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                              isSelected ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible"
                            )}>
                            <Check className={cn("h-4 w-4")} />
                          </div>
                          <div className="flex flex-col">
                            <span>{service.name}</span>
                            <span className="text-xs text-gray-500">{service.duration} min • {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(service.price)}</span>
                          </div>
                        </CommandItem>
                      )})}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label>Date</Label>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                        variant={"outline"}
                        className={cn(
                            "w-full justify-start text-left font-normal bg-white",
                            !date && "text-muted-foreground"
                        )}
                        >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "dd/MM/yyyy") : <span>Pick a date</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <div className="rounded-md border bg-white">
                            <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            initialFocus
                            className="rounded-md border"
                            />
                        </div>
                    </PopoverContent>
                </Popover>
            </div>
            <div className="space-y-2">
                <Label>Time</Label>
                <div className="relative">
                    <Clock className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
                    <Input 
                        type="time" 
                        value={time} 
                        onChange={(e) => setTime(e.target.value)}
                        className="pl-9 bg-white"
                    />
                </div>
            </div>
          </div>

          {/* Staff & Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label>Staff</Label>
                <Select value={staffId} onValueChange={setStaffId}>
                    <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Any Staff" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="any">Any Staff</SelectItem>
                        {staffList.map((staff: any) => (
                            <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label>Duration (min)</Label>
                <Input 
                    type="number" 
                    value={duration} 
                    onChange={(e) => setDuration(parseInt(e.target.value))}
                    className="bg-white"
                />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label>Notes</Label>
            <Input 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add booking notes..."
                className="bg-white"
            />
          </div>
        </div>

        <DialogFooter className="p-6 pt-2 border-t border-gray-100 bg-gray-50/50">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSubmit} className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">
                Create Booking
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Create Customer Dialog */}
    <Dialog open={isCreateCustomerOpen} onOpenChange={setIsCreateCustomerOpen}>
        <DialogContent className="sm:max-w-[400px] bg-white">
            <DialogHeader>
                <DialogTitle>Create New Customer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input 
                        value={newCustomerName} 
                        onChange={(e) => setNewCustomerName(e.target.value)}
                        placeholder="Enter customer name"
                    />
                </div>
                <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input 
                        value={newCustomerPhone} 
                        onChange={(e) => setNewCustomerPhone(e.target.value)}
                        placeholder="Enter phone number"
                    />
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateCustomerOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateCustomer} disabled={isCreatingCustomer} className="bg-ivy-primary text-white">
                    {isCreatingCustomer && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Create Customer
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    </>
  );
}
