'use client';

import React, { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn, formatCurrency } from "@/lib/utils";
import { Check, ChevronsUpDown, Calendar as CalendarIcon, Search, UserPlus, Clock, Loader2, MapPin, Globe, Sparkles, Image as ImageIcon, ChevronDown, ChevronUp } from "lucide-react";
import { format, parse } from "date-fns";
import { vi } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import useSWR from 'swr';
import { toast } from "sonner";
import { useDebounce } from "../../../../hooks/use-debounce";
import { useSession, signOut } from "next-auth/react";
import { StaffSelect } from "@/components/ui/staff-select";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import Image from "next/image";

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
      headers['Authorization'] = `Bearer ${session.user.payloadToken}`;
    }
    const res = await fetch(url, { headers });
    if (!res.ok) {
        if (res.status === 401) {
            const errData = await res.json().catch(() => ({}));
            console.error("Search 401 Debug:", errData);
            
            // Check if token expired
            if (errData?.debug?.methodCError?.includes('jwt expired')) {
                toast.error("Session expired. Please login again.");
                signOut({ callbackUrl: '/login' });
            }
            
            throw new Error("Unauthorized");
        }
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
  const [newCustomerDOB, setNewCustomerDOB] = useState<Date | undefined>(undefined);
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);

  // Search State
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerOpen, setCustomerOpen] = useState(false);
  const debouncedCustomerSearch = useDebounce(customerSearch, 300);
  
  const [serviceOpen, setServiceOpen] = useState(false);
  const [serviceSearch, setServiceSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isCategoryExpanded, setIsCategoryExpanded] = useState(false);
  
  // Data Fetching
  const { data: posItems } = useSWR('/api/pos/items', fetcher);
  // The API returns an array of items, filter for services
  const services = Array.isArray(posItems) 
    ? posItems.filter((item: any) => item.type === 'service') 
    : [];

  const { data: categoriesData } = useSWR('/api/categories?limit=100&sort=order&where[type][equals]=service', fetcher);
  const categories = categoriesData?.docs || [];

  const { data: financeSettings } = useSWR('/api/globals/finance-settings', fetcher);
  // Ensure currency is a string code
  const rawCurrency = financeSettings?.currency;
  const currency = (typeof rawCurrency === 'object' && rawCurrency !== null) 
      ? (rawCurrency.code || rawCurrency.id || 'CAD') 
      : (rawCurrency || 'CAD');

  const filteredServices = services.filter((service: any) => {
      if (serviceSearch) return true; // Bypass category filter if searching
      if (selectedCategory === 'all') return true;
      const catId = typeof service.category === 'object' ? service.category?.id : service.category;
      return catId === selectedCategory;
  });

  const { data: customerResults, isLoading: isLoadingCustomers, mutate: mutateCustomers } = useSWR(
    // @ts-ignore
    (debouncedCustomerSearch && session?.user?.payloadToken) ? `/api/globalsearch?q=${debouncedCustomerSearch}&context=admin&type=customers` : null,
    fetcher
  );
  const customers = customerResults?.results || [];

  // Reset form when opening (Load Draft)
  useEffect(() => {
    if (isOpen) {
      const draft = localStorage.getItem('quick_booking_draft');
      let parsedDraft: any = null;
      if (draft) {
          try { parsedDraft = JSON.parse(draft); } catch {}
      }

      // Date
      if (initialDate) setDate(initialDate);
      else if (parsedDraft?.date) setDate(new Date(parsedDraft.date));
      else setDate(new Date());

      // Time
      if (initialTime) setTime(initialTime);
      else if (parsedDraft?.time) setTime(parsedDraft.time);
      else setTime("09:00");

      // Staff
      if (initialStaffId) setStaffId(initialStaffId);
      else if (parsedDraft?.staffId) setStaffId(parsedDraft.staffId);
      else setStaffId("");

      // Location
      if (initialLocationId) setLocationId(initialLocationId);
      else if (parsedDraft?.locationId) setLocationId(parsedDraft.locationId);
      else if (locations.length > 0) setLocationId(locations[0].id);
      else setLocationId("");

      // Restore Draft Fields
      if (parsedDraft && !initialDate) { // Only restore draft if not opening specific slot
          setSelectedServiceIds(parsedDraft.selectedServiceIds || []);
          setCustomerId(parsedDraft.customerId || "");
          setSelectedCustomerObj(parsedDraft.selectedCustomerObj || null);
          setNotes(parsedDraft.notes || "");
          setCustomerSearch(parsedDraft.customerSearch || "");
      } else if (!parsedDraft) {
          // Reset if no draft
          setSelectedServiceIds([]);
          setCustomerId("");
          setSelectedCustomerObj(null);
          setNotes("");
          setCustomerSearch("");
      }
    }
  }, [isOpen, initialDate, initialTime, initialStaffId, initialLocationId]);

  // Auto-save Draft
  useEffect(() => {
      if (!isOpen) return;
      const draft = {
          date, time, staffId, selectedServiceIds, customerId, selectedCustomerObj, locationId, notes, customerSearch
      };
      localStorage.setItem('quick_booking_draft', JSON.stringify(draft));
  }, [date, time, staffId, selectedServiceIds, customerId, selectedCustomerObj, locationId, notes, customerSearch, isOpen]);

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
                fullName: newCustomerName,
                phone: newCustomerPhone,
                dob: newCustomerDOB ? newCustomerDOB.toISOString() : undefined,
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
        setNewCustomerDOB(undefined);
        
        // Optionally mutate SWR to include this new customer if we were searching
        // mutateCustomers(); 
    } catch (error) {
        console.error(error);
        toast.error("Failed to create customer");
    } finally {
        setIsCreatingCustomer(false);
    }
  };

  const handleSmartAssign = () => {
      if (!staffList || staffList.length === 0) {
          toast.error("No staff available");
          return;
      }
      // Mock Smart Assign: Pick random
      const random = staffList[Math.floor(Math.random() * staffList.length)];
      setStaffId(random.id);
      toast.success(`Smart Assigned: ${random.name || random.fullName}`);
  };

  const handleSubmit = async (shouldPay: boolean = false) => {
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
          customer: {
            name: selectedCustomer.name || selectedCustomer.fullName,
            phone: selectedCustomer.phone,
            email: selectedCustomer.email,
            user: selectedCustomer.user?.id || selectedCustomer.user, // If available
          },
          staff: staffId || undefined, // Optional
          notes,
          source: 'webapp',
          location: locationId,
          status: shouldPay ? 'confirmed' : 'pending', // Auto-confirm if paying
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create booking');
      }

      const bookingData = await res.json();
      const bookingId = bookingData.doc?.id || bookingData.id;

      toast.success("Booking created successfully");
      localStorage.removeItem('quick_booking_draft'); // Clear draft
      onSuccess();
      onClose();

      if (shouldPay && bookingId) {
          // Redirect to POS or Open Payment Modal
          // For now, we'll simulate a redirect or action
          window.location.href = `/webapp/pos/orders/create?bookingId=${bookingId}`;
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to create booking");
    }
  };

  const selectedServicesList = services.filter((s: any) => selectedServiceIds.includes(s.id));
  // Use stored object or find in current list (fallback)
  const rawSelectedCustomer = selectedCustomerObj || customers.find((c: any) => c.id === customerId); 
  const selectedCustomer = rawSelectedCustomer?.metadata || rawSelectedCustomer;

  return (
    <>
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto p-0 gap-0">
        <SheetHeader className="p-6 pb-4 border-b border-gray-100">
          <SheetTitle className="font-playfair text-xl">Quick Booking</SheetTitle>
        </SheetHeader>
        
        <div className="p-6 space-y-6">
          {/* Location (if multiple) */}
          {locations.length > 1 && (
            <div className="space-y-2">
                <Label>Location</Label>
                <Select value={locationId} onValueChange={setLocationId}>
                    <SelectTrigger className="bg-white w-full rounded-xl border-gray-200 focus:ring-ivy-primary focus:border-ivy-primary">
                        <SelectValue placeholder="Select Location" />
                    </SelectTrigger>
                    <SelectContent>
                        {locations.map((loc: any) => (
                            <SelectItem key={loc.id} value={loc.id}>
                                <div className="flex items-center gap-2">
                                    {loc.type === 'virtual' ? <Globe className="w-4 h-4 text-blue-500" /> : <MapPin className="w-4 h-4 text-red-500" />}
                                    {loc.name}
                                </div>
                            </SelectItem>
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
                  className="w-full justify-between bg-white rounded-xl border-gray-200 hover:bg-gray-50 hover:text-gray-900"
                >
                  {selectedCustomer ? (
                    <div className="flex flex-col items-start text-left">
                        <span className="font-medium">{selectedCustomer.fullName || selectedCustomer.name || selectedCustomer.title}</span>
                        {(selectedCustomer.phone || selectedCustomer.subtitle) && <span className="text-xs text-gray-500">{selectedCustomer.phone || selectedCustomer.subtitle}</span>}
                    </div>
                  ) : (
                    <span className="text-gray-500">Search customer by name or phone...</span>
                  )}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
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
                            value={`${customer.title || customer.name} ${customer.subtitle || customer.phone} ${customer.id}`}
                            onSelect={() => {
                                setCustomerId(customer.id);
                                setSelectedCustomerObj(customer.metadata || customer);
                                setCustomerSearch(customer.title || customer.name);
                                setCustomerOpen(false);
                            }}
                            className="flex items-center justify-between py-3"
                            >
                            <div>
                                <div className="font-medium">{customer.title || customer.name}</div>
                                <div className="text-xs text-gray-500">{customer.subtitle || customer.phone}</div>
                            </div>
                            {customerId === customer.id && (
                                <Check className="h-4 w-4 text-ivy-primary" />
                            )}
                            </CommandItem>
                        ))}
                        </CommandGroup>
                    )}
                    <div className="p-2 border-t border-gray-100">
                        <Button variant="ghost" className="w-full justify-start text-ivy-primary" onClick={() => {
                            setIsCreateCustomerOpen(true);
                            // Auto-fill based on search input
                            if (customerSearch) {
                                if (/^\d+$/.test(customerSearch)) {
                                    setNewCustomerPhone(customerSearch);
                                    setNewCustomerName("");
                                } else {
                                    setNewCustomerName(customerSearch);
                                    setNewCustomerPhone("");
                                }
                            }
                        }}>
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
                  className="w-full justify-between bg-white h-auto min-h-[40px] py-2 rounded-xl border-gray-200 hover:bg-gray-50 hover:text-gray-900"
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
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                <div className="p-2 border-b border-gray-100 bg-gray-50/50 flex items-start gap-2">
                    {isCategoryExpanded ? (
                        <div className="flex flex-wrap gap-2 flex-1">
                            <Button
                                variant={selectedCategory === 'all' ? "default" : "outline"}
                                size="sm"
                                className={cn("h-7 text-xs", selectedCategory === 'all' && "bg-ivy-primary text-white hover:bg-ivy-primary/90")}
                                onClick={() => setSelectedCategory('all')}
                            >
                                All
                            </Button>
                            {categories.map((cat: any) => (
                                <Button
                                    key={cat.id}
                                    variant={selectedCategory === cat.id ? "default" : "outline"}
                                    size="sm"
                                    className={cn("h-7 text-xs", selectedCategory === cat.id && "bg-ivy-primary text-white hover:bg-ivy-primary/90")}
                                    onClick={() => setSelectedCategory(cat.id)}
                                >
                                    {cat.title || cat.name}
                                </Button>
                            ))}
                        </div>
                    ) : (
                        <ScrollArea className="w-full whitespace-nowrap flex-1">
                            <div className="flex w-max space-x-2 p-1">
                                <Button
                                    variant={selectedCategory === 'all' ? "default" : "outline"}
                                    size="sm"
                                    className={cn("h-7 text-xs", selectedCategory === 'all' && "bg-ivy-primary text-white hover:bg-ivy-primary/90")}
                                    onClick={() => setSelectedCategory('all')}
                                >
                                    All
                                </Button>
                                {categories.map((cat: any) => (
                                    <Button
                                        key={cat.id}
                                        variant={selectedCategory === cat.id ? "default" : "outline"}
                                        size="sm"
                                        className={cn("h-7 text-xs", selectedCategory === cat.id && "bg-ivy-primary text-white hover:bg-ivy-primary/90")}
                                        onClick={() => setSelectedCategory(cat.id)}
                                    >
                                        {cat.title || cat.name}
                                    </Button>
                                ))}
                            </div>
                            <ScrollBar orientation="horizontal" />
                        </ScrollArea>
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0"
                        onClick={() => setIsCategoryExpanded(!isCategoryExpanded)}
                    >
                        {isCategoryExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                </div>
                <Command>
                  <CommandInput 
                    placeholder="Search service..." 
                    value={serviceSearch}
                    onValueChange={setServiceSearch}
                  />
                  <CommandList>
                    <CommandEmpty>No service found.</CommandEmpty>
                    <CommandGroup>
                      {filteredServices.map((service: any) => {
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
                              "mr-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-primary",
                              isSelected ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible"
                            )}>
                            <Check className={cn("h-4 w-4")} />
                          </div>
                          
                          {/* Service Image */}
                          <div className="relative w-10 h-10 mr-3 shrink-0 rounded-md overflow-hidden bg-gray-100 border border-gray-200">
                              {service.image?.url ? (
                                  <Image 
                                      src={service.image.url} 
                                      alt={service.name} 
                                      fill 
                                      className="object-cover"
                                  />
                              ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                                      <ImageIcon className="w-5 h-5" />
                                  </div>
                              )}
                          </div>

                          <div className="flex flex-col w-full overflow-hidden">
                            <div className="flex justify-between items-center w-full">
                                <span className="font-medium truncate mr-2">{service.name}</span>
                                <div className="flex items-center gap-2 shrink-0 text-sm text-gray-700">
                                    <span>{service.duration} min</span>
                                    <span className="font-bold text-ivy-primary">
                                        {formatCurrency(service.price, currency)}
                                    </span>
                                </div>
                            </div>
                            <span className="text-xs text-gray-400 truncate">
                                {service.categoryName}
                            </span>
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
                            "w-full justify-start text-left font-normal bg-white rounded-xl border-gray-200 hover:bg-gray-50 hover:text-gray-900",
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
                        className="pl-9 bg-white h-10 border-gray-200 rounded-xl focus:border-ivy-primary focus:ring-1 focus:ring-ivy-primary transition-all"
                    />
                </div>
            </div>
          </div>

          {/* Staff (Full Width) */}
          <div className="space-y-2">
              <div className="flex items-center justify-between">
                  <Label>Staff</Label>
                  <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-5 text-[10px] px-2 text-ivy-primary hover:text-ivy-primary/80"
                      onClick={handleSmartAssign}
                  >
                      <Sparkles className="w-3 h-3 mr-1" />
                      Smart Assign
                  </Button>
              </div>
              <StaffSelect 
                  staff={staffList.map(s => ({
                      ...s,
                      capacity: s.capacity || { current: Math.floor(Math.random() * 3), max: 5 }
                  }))}
                  value={staffId}
                  onSelect={setStaffId}
                  placeholder="Any Staff"
                  className="w-full rounded-xl border-gray-200 focus:ring-ivy-primary focus:border-ivy-primary"
              />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label>Notes</Label>
            <Input 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add booking notes..."
                className="bg-white rounded-xl border-gray-200 focus:border-ivy-primary focus:ring-1 focus:ring-ivy-primary transition-all"
            />
          </div>
        </div>

        <SheetFooter className="p-6 pt-4 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row-reverse gap-3 sm:justify-between">
            <div className="flex gap-3 w-full sm:w-auto">
                <Button onClick={() => handleSubmit(true)} variant="secondary" className="flex-1 sm:flex-none bg-green-600 text-white hover:bg-green-700 rounded-xl">
                    Create & Pay
                </Button>
                <Button onClick={() => handleSubmit(false)} className="flex-1 sm:flex-none bg-ivy-primary hover:bg-ivy-primary/90 text-white rounded-xl">
                    Create Booking
                </Button>
            </div>
            <Button variant="outline" onClick={onClose} className="w-full sm:w-auto rounded-xl border-gray-200">Cancel</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>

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
                <div className="space-y-2">
                    <Label>Date of Birth</Label>
                    <div className="flex gap-2">
                        <Select 
                            value={newCustomerDOB ? newCustomerDOB.getDate().toString() : ""} 
                            onValueChange={(d) => {
                                const date = newCustomerDOB || new Date(2000, 0, 1);
                                date.setDate(parseInt(d));
                                setNewCustomerDOB(new Date(date));
                            }}
                        >
                            <SelectTrigger className="w-[80px]">
                                <SelectValue placeholder="Day" />
                            </SelectTrigger>
                            <SelectContent>
                                {Array.from({length: 31}, (_, i) => i + 1).map(d => (
                                    <SelectItem key={d} value={d.toString()}>{d}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select 
                            value={newCustomerDOB ? (newCustomerDOB.getMonth() + 1).toString() : ""} 
                            onValueChange={(m) => {
                                const date = newCustomerDOB || new Date(2000, 0, 1);
                                date.setMonth(parseInt(m) - 1);
                                setNewCustomerDOB(new Date(date));
                            }}
                        >
                            <SelectTrigger className="w-[120px]">
                                <SelectValue placeholder="Month" />
                            </SelectTrigger>
                            <SelectContent>
                                {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                                    <SelectItem key={m} value={m.toString()}>Month {m}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select 
                            value={newCustomerDOB ? newCustomerDOB.getFullYear().toString() : ""} 
                            onValueChange={(y) => {
                                const date = newCustomerDOB || new Date(2000, 0, 1);
                                date.setFullYear(parseInt(y));
                                setNewCustomerDOB(new Date(date));
                            }}
                        >
                            <SelectTrigger className="w-[100px]">
                                <SelectValue placeholder="Year" />
                            </SelectTrigger>
                            <SelectContent>
                                {Array.from({length: 100}, (_, i) => new Date().getFullYear() - i).map(y => (
                                    <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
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
