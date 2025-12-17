"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface Staff {
  id: string
  name: string
  capacity?: { current: number, max: number }
  status?: 'available' | 'busy' | 'offline'
}

interface StaffSelectProps {
  staff: Staff[]
  value?: string
  onSelect: (value: string) => void
  placeholder?: string
  className?: string
}

export function StaffSelect({ staff, value, onSelect, placeholder = "Select staff...", className }: StaffSelectProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between bg-white", className)}
        >
          {value
            ? staff.find((s) => s.id === value)?.name
            : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search staff..." />
          <CommandList>
            <CommandEmpty>No staff found.</CommandEmpty>
            <CommandGroup>
              {staff.map((s) => (
                <CommandItem
                  key={s.id}
                  value={`${s.name} ${s.id}`}
                  onSelect={() => {
                    onSelect(s.id)
                    setOpen(false)
                  }}
                  className="flex justify-between items-center"
                >
                  <div className="flex items-center">
                    <Check
                        className={cn(
                        "mr-2 h-4 w-4",
                        value === s.id ? "opacity-100" : "opacity-0"
                        )}
                    />
                    {s.name}
                  </div>
                  {s.capacity && (
                      <span className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded-full",
                          s.capacity.current >= s.capacity.max ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                      )}>
                          {s.capacity.current}/{s.capacity.max}
                      </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
