import React from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MultiStaffSelect } from "@/components/ui/multi-staff-select";
import { MultiCategorySelect } from "@/components/ui/multi-category-select";
import { MultiServiceSelect } from "@/components/ui/multi-service-select";
import { Filter, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BookingFilterSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  staffList: any[];
  selectedStaff: string[];
  onStaffChange: (selected: string[]) => void;
  categories: any[];
  selectedCategories: string[];
  onCategoryChange: (selected: string[]) => void;
  services: any[];
  selectedServices: string[];
  onServiceChange: (selected: string[]) => void;
  onReset: () => void;
}

export function BookingFilterSheet({
  isOpen,
  onOpenChange,
  staffList,
  selectedStaff,
  onStaffChange,
  categories,
  selectedCategories,
  onCategoryChange,
  services,
  selectedServices,
  onServiceChange,
  onReset,
}: BookingFilterSheetProps) {
  
  // Filter services based on selected categories
  const filteredServices = selectedCategories.length > 0
    ? services.filter(s => {
        const catId = typeof s.category === 'object' ? s.category?.id : s.category;
        return selectedCategories.includes(catId);
      })
    : services;

  const activeFiltersCount = selectedStaff.length + selectedCategories.length + selectedServices.length;

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter Bookings
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {activeFiltersCount} active
              </Badge>
            )}
          </SheetTitle>
          <SheetDescription>
            Narrow down the calendar view by staff, category, or service.
          </SheetDescription>
        </SheetHeader>

        <div className="grid gap-6 py-6">
          {/* Staff Filter */}
          <div className="space-y-2">
            <Label>Staff Members</Label>
            <MultiStaffSelect
              staff={staffList}
              selected={selectedStaff}
              onChange={onStaffChange}
              placeholder="Select staff..."
            />
          </div>

          {/* Category Filter */}
          <div className="space-y-2">
            <Label>Service Categories</Label>
            <MultiCategorySelect
              categories={categories}
              selected={selectedCategories}
              onChange={(cats) => {
                onCategoryChange(cats);
                // Optional: Clear selected services if they don't belong to new categories?
                // For now, keep them, or maybe filter them out.
                // Let's keep it simple.
              }}
              placeholder="Select categories..."
            />
          </div>

          {/* Service Filter */}
          <div className="space-y-2">
            <Label>Services</Label>
            <MultiServiceSelect
              services={filteredServices}
              selected={selectedServices}
              onChange={onServiceChange}
              placeholder="Select services..."
            />
            {selectedCategories.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Showing services from {selectedCategories.length} selected categories.
              </p>
            )}
          </div>
        </div>

        <SheetFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onReset} className="w-full sm:w-auto">
            <X className="w-4 h-4 mr-2" />
            Reset Filters
          </Button>
          <SheetClose asChild>
            <Button type="submit" className="w-full sm:w-auto bg-ivy-primary text-white hover:bg-ivy-primary/90">
              Apply Filters
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
