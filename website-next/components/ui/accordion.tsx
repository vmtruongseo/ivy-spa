'use client';

import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const AccordionContext = React.createContext<{
  openItems: string[];
  toggleItem: (value: string) => void;
} | null>(null);

interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: 'single' | 'multiple';
  collapsible?: boolean;
  defaultValue?: string | string[];
  value?: string | string[];
  onValueChange?: (value: any) => void;
}

const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  ({ className, type = 'single', collapsible = false, defaultValue, value, onValueChange, children, ...props }, ref) => {
    // Internal state for uncontrolled mode
    const [internalOpenItems, setInternalOpenItems] = React.useState<string[]>(
      Array.isArray(defaultValue) ? defaultValue : defaultValue ? [defaultValue] : []
    );

    // Determine if controlled
    const isControlled = value !== undefined;
    
    // Current open items (controlled or internal)
    const openItems = isControlled 
      ? (Array.isArray(value) ? value : value ? [value] : [])
      : internalOpenItems;

    const toggleItem = React.useCallback((itemValue: string) => {
      const nextItems = (() => {
        if (type === 'multiple') {
          return openItems.includes(itemValue)
            ? openItems.filter((v) => v !== itemValue)
            : [...openItems, itemValue];
        } else {
          // Single mode
          if (openItems.includes(itemValue)) {
            return collapsible ? [] : [itemValue];
          } else {
            return [itemValue];
          }
        }
      })();

      if (isControlled) {
        // If controlled, just call the callback
        // For single mode, we might want to pass just the string, but for consistency let's see how Radix does it.
        // Radix passes string for single, string[] for multiple.
        if (onValueChange) {
            if (type === 'multiple') {
                onValueChange(nextItems);
            } else {
                onValueChange(nextItems[0] || '');
            }
        }
      } else {
        // If uncontrolled, update internal state
        setInternalOpenItems(nextItems);
      }
    }, [type, collapsible, isControlled, openItems, onValueChange]);

    return (
      <AccordionContext.Provider value={{ openItems, toggleItem }}>
        <div ref={ref} className={cn("space-y-1", className)} {...props}>
          {children}
        </div>
      </AccordionContext.Provider>
    );
  }
);
Accordion.displayName = "Accordion";

const AccordionItemContext = React.createContext<{ value: string } | null>(null);

const AccordionItem = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { value: string }>(
  ({ className, value, children, ...props }, ref) => {
    return (
      <AccordionItemContext.Provider value={{ value }}>
        <div ref={ref} className={cn("border-b", className)} {...props}>
          {children}
        </div>
      </AccordionItemContext.Provider>
    );
  }
);
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, children, onClick, ...props }, ref) => {
    const context = React.useContext(AccordionContext);
    const itemContext = React.useContext(AccordionItemContext);

    if (!context || !itemContext) {
      throw new Error("AccordionTrigger must be used within Accordion and AccordionItem");
    }

    const { openItems, toggleItem } = context;
    const { value } = itemContext;
    const isOpen = openItems.includes(value);

    return (
      <div className="flex">
        <button
          ref={ref}
          type="button"
          onClick={(e) => {
            toggleItem(value);
            onClick?.(e);
          }}
          className={cn(
            "flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline",
            isOpen && "[&>svg]:rotate-180",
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

const AccordionContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const context = React.useContext(AccordionContext);
    const itemContext = React.useContext(AccordionItemContext);

    if (!context || !itemContext) {
      throw new Error("AccordionContent must be used within Accordion and AccordionItem");
    }

    const { openItems } = context;
    const { value } = itemContext;
    const isOpen = openItems.includes(value);

    if (!isOpen) return null;

    return (
      <div
        ref={ref}
        className={cn("overflow-hidden text-sm transition-all animate-in slide-in-from-top-1", className)}
        {...props}
      >
        <div className="pb-4 pt-0">{children}</div>
      </div>
    );
  }
);
AccordionContent.displayName = "AccordionContent";

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
