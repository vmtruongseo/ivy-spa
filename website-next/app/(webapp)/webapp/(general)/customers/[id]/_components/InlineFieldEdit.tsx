'use client'

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Edit2, Check, X, Loader2 } from 'lucide-react';
import { updateCustomer } from '@/actions/customer';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface InlineFieldEditProps {
  customerId: string;
  fieldName: string;
  label: string;
  value: any;
  type?: 'text' | 'textarea' | 'date' | 'select' | 'number';
  options?: { label: string; value: string }[];
  className?: string;
  fullObject?: any; // Pass the full object if we need to handle nested merges
}

export default function InlineFieldEdit({
  customerId,
  fieldName,
  label,
  value,
  type = 'text',
  options = [],
  className,
  fullObject,
}: InlineFieldEditProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentValue, setCurrentValue] = useState(value);
  const router = useRouter();

  // Initialize value when opening
  const handleOpenChange = (open: boolean) => {
    if (open) {
        // Format date for input
        if (type === 'date' && value) {
            try {
                setCurrentValue(format(new Date(value), 'yyyy-MM-dd'));
            } catch (e) {
                setCurrentValue('');
            }
        } else {
            setCurrentValue(value || '');
        }
    }
    setIsOpen(open);
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      let payloadValue = currentValue;
      
      if (type === 'number') {
        payloadValue = Number(currentValue);
      }
      
      let data: any = {};
      
      // Handle nested fields (dot notation)
      if (fieldName.includes('.')) {
        const parts = fieldName.split('.');
        if (parts.length === 2) {
            const groupName = parts[0];
            const keyName = parts[1];
            
            // If we have the full object, we can merge
            if (fullObject && fullObject[groupName]) {
                data[groupName] = {
                    ...fullObject[groupName],
                    [keyName]: payloadValue
                };
            } else {
                // Fallback: just send the partial object (might be risky if Payload replaces the group)
                // But for 'tracking', it's a group field.
                data[groupName] = { [keyName]: payloadValue };
            }
        }
      } else {
        data[fieldName] = payloadValue;
      }

      const result = await updateCustomer(customerId, data);
      if (result.success) {
        toast.success(`${label} updated`);
        setIsOpen(false);
        router.refresh();
      } else {
        toast.error("Failed to update");
      }
    } catch (error) {
      toast.error("Error updating");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button 
            variant="ghost" 
            size="icon" 
            className={cn("h-6 w-6 ml-2 opacity-0 group-hover:opacity-100 transition-opacity", className)}
            onClick={(e) => e.stopPropagation()}
        >
          <Edit2 className="h-3 w-3 text-gray-400 hover:text-ivy-primary" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" onClick={(e) => e.stopPropagation()}>
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Edit {label}</h4>
            <p className="text-sm text-muted-foreground">
              Update the {label.toLowerCase()} for this customer.
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor={fieldName}>{label}</Label>
            {type === 'text' && (
                <Input 
                    id={fieldName} 
                    value={currentValue} 
                    onChange={(e) => setCurrentValue(e.target.value)} 
                />
            )}
            {type === 'number' && (
                <Input 
                    id={fieldName} 
                    type="number"
                    value={currentValue} 
                    onChange={(e) => setCurrentValue(e.target.value)} 
                />
            )}
            {type === 'textarea' && (
                <Textarea 
                    id={fieldName} 
                    value={currentValue} 
                    onChange={(e) => setCurrentValue(e.target.value)} 
                />
            )}
            {type === 'date' && (
                <Input 
                    id={fieldName} 
                    type="date"
                    value={currentValue} 
                    onChange={(e) => setCurrentValue(e.target.value)} 
                />
            )}
            {type === 'select' && (
                <Select value={currentValue} onValueChange={setCurrentValue}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select..." />
                    </SelectTrigger>
                    <SelectContent>
                        {options.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsOpen(false)}>
                <X className="h-4 w-4 mr-1" /> Cancel
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                Save
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
