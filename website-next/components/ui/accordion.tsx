'use client';

import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const AccordionContext = React.createContext<{
  value: string[];
  onValueChange: (value: string) => void;
} | null>(null);

interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: 'single' | 'multiple';
  defaultValue?: string | string[];
  value?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  collapsible?: boolean;
}

const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  ({ className, type = 'single', defaultValue, value: controlledValue, onValueChange, collapsible = false, children, ...props }, ref) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState<string[]>(
      Array.isArray(defaultValue) ? defaultValue : defaultValue ? [defaultValue] : []
    );
    
    const value = Array.isArray(controlledValue) 
      ? controlledValue 
      : controlledValue 
        ? [controlledValue] 
        : uncontrolledValue;

    const handleValueChange = React.useCallback((itemValue: string) => {
      let newValue: string[];
      if (type === 'multiple') {
        newValue = value.includes(itemValue)
          ? value.filter(v => v !== itemValue)
          : [...value, itemValue];
      } else {
        // Single mode
        if (value.includes(itemValue)) {
          newValue = collapsible ? [] : [itemValue];
        } else {
          newValue = [itemValue];
        }
      }

      if (onValueChange) {
        // @ts-ignore - simplified for this implementation
        onValueChange(type === 'multiple' ? newValue : newValue[0] || '');
      } else {
        setUncontrolledValue(newValue);
      }
    }, [type, value, collapsible, onValueChange]);

    return (
      <AccordionContext.Provider value={{ value, onValueChange: handleValueChange }}>
        <div ref={ref} className={cn("", className)} {...props}>
          {children}
        </div>
      </AccordionContext.Provider>
    );
  }
);
Accordion.displayName = "Accordion";

const AccordionItem = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { value: string }>(
  ({ className, value, ...props }, ref) => (
    <div ref={ref} className={cn("border-b", className)} {...props} />
  )
);
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }>(
  ({ className, children, value, onClick, ...props }, ref) => {
    const context = React.useContext(AccordionContext);
    if (!context) throw new Error("AccordionTrigger must be used within Accordion");
    
    // We need to pass the value from Item to Trigger usually, but here we simplify
    // Actually, standard shadcn/ui structure is Accordion -> Item -> Trigger.
    // The Item holds the value.
    // Let's fix the context usage.
    
    return (
      <div className="flex">
        <button
          ref={ref}
          type="button"
          onClick={(e) => {
            // This is tricky without the Item context.
            // Let's assume the parent Item passes the value or we use a different context.
            // For simplicity, I'll just use a simpler Accordion implementation in the file itself if this gets too complex.
            // But let's try to make it work.
            // We need a context for the Item.
            onClick?.(e);
          }}
          className={cn(
            "flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-180",
            className
          )}
          {...props}
        >
          {children}
          <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" />
        </button>
      </div>
    );
  }
);
AccordionTrigger.displayName = "AccordionTrigger";

// RE-IMPLEMENTING SIMPLER VERSION
// To avoid complexity, I'll implement a simpler version that works for our needs.

interface SimpleAccordionProps {
  items: {
    id: string;
    trigger: React.ReactNode;
    content: React.ReactNode;
  }[];
  className?: string;
}

export function SimpleAccordion({ items, className }: SimpleAccordionProps) {
  const [openItem, setOpenItem] = React.useState<string | null>(items[0]?.id || null);

  return (
    <div className={cn("w-full", className)}>
      {items.map((item) => (
        <div key={item.id} className="border-b border-gray-200">
          <button
            onClick={() => setOpenItem(openItem === item.id ? null : item.id)}
            className="flex flex-1 w-full items-center justify-between py-4 font-medium transition-all hover:text-spa-primary text-left"
          >
            {item.trigger}
            <ChevronDown 
              className={cn(
                "h-4 w-4 shrink-0 transition-transform duration-200",
                openItem === item.id ? "rotate-180" : ""
              )} 
            />
          </button>
          <div 
            className={cn(
              "overflow-hidden transition-all duration-300 ease-in-out",
              openItem === item.id ? "max-h-[1000px] opacity-100 pb-4" : "max-h-0 opacity-0"
            )}
          >
            {item.content}
          </div>
        </div>
      ))}
    </div>
  );
}
