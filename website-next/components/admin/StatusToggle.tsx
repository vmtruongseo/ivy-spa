'use client';

import React, { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface StatusToggleProps {
    id: string;
    collection: string;
    currentStatus: string;
    activeValue?: string;
    inactiveValue?: string;
    className?: string;
    onSuccess?: (newStatus: string) => void;
}

/**
 * Quick toggle switch for status field in admin listing pages.
 * Allows users to toggle between active/inactive status without navigating to edit page.
 */
export function StatusToggle({
    id,
    collection,
    currentStatus,
    activeValue = 'active',
    inactiveValue = 'inactive',
    className,
    onSuccess,
}: StatusToggleProps) {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(currentStatus);

    const isActive = status === activeValue;

    const handleToggle = async (checked: boolean) => {
        const newStatus = checked ? activeValue : inactiveValue;
        setLoading(true);

        try {
            const response = await fetch('/api/status-update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    collection,
                    id,
                    status: newStatus,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to update status');
            }

            setStatus(newStatus);
            toast.success(`Status updated to ${newStatus}`);
            onSuccess?.(newStatus);
        } catch (error) {
            toast.error('Failed to update status');
            console.error('Status toggle error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={cn("flex items-center gap-2", className)} onClick={(e) => e.stopPropagation()}>
            <Switch
                checked={isActive}
                onCheckedChange={handleToggle}
                disabled={loading}
                className="data-[state=checked]:bg-ivy-primary"
            />
            <span className={cn(
                "text-xs font-medium capitalize",
                isActive ? "text-green-600" : "text-gray-400"
            )}>
                {status}
            </span>
        </div>
    );
}
