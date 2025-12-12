'use client';

import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

type ReviewsFilterProps = {
  filters: {
    rating: number | null;
    service: string | null;
    staff: string | null;
    withPhotos: boolean;
  };
  onFilterChange: (filters: any) => void;
  services?: { id: string; name: string }[];
  staff?: { id: string; name: string }[];
};

export const ReviewsFilter: React.FC<ReviewsFilterProps> = ({
  filters,
  onFilterChange,
  services = [],
  staff = [],
}) => {
  const updateFilter = (key: string, value: any) => {
    onFilterChange({
      ...filters,
      [key]: value === 'all' ? null : value,
    });
  };

  return (
    <div className="flex flex-wrap gap-4 items-center mb-6 p-4 bg-secondary/20 rounded-lg">
      <div className="flex items-center gap-2">
        <Label>Rating:</Label>
        <Select
          value={filters.rating?.toString() || 'all'}
          onValueChange={(val) => updateFilter('rating', val === 'all' ? null : Number(val))}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="All Ratings" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Ratings</SelectItem>
            <SelectItem value="5">5 Stars</SelectItem>
            <SelectItem value="4">4 Stars & Up</SelectItem>
            <SelectItem value="3">3 Stars & Up</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Label>Service:</Label>
        <Select
          value={filters.service || 'all'}
          onValueChange={(val) => updateFilter('service', val)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Services" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Services</SelectItem>
            {services.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Label>Staff:</Label>
        <Select
          value={filters.staff || 'all'}
          onValueChange={(val) => updateFilter('staff', val)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Staff" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Staff</SelectItem>
            {staff.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <Checkbox
          id="withPhotos"
          checked={filters.withPhotos}
          onCheckedChange={(checked) => updateFilter('withPhotos', checked)}
        />
        <Label htmlFor="withPhotos" className="cursor-pointer">
          With Photos Only
        </Label>
      </div>
    </div>
  );
};
