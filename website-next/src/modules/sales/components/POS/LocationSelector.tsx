'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { MapPin, Loader2 } from 'lucide-react';
import { Location } from '@/hooks/useKioskLocation';
import { toast } from 'sonner';

interface LocationSelectorProps {
    open: boolean;
    onSelect: (location: Location) => void;
}

export default function LocationSelector({ open, onSelect }: LocationSelectorProps) {
    const [locations, setLocations] = useState<Location[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (open) {
            fetchLocations();
        }
    }, [open]);

    const fetchLocations = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/locations?limit=100');
            if (!res.ok) throw new Error('Failed to fetch locations');
            const data = await res.json();
            setLocations(data.docs || data); // Handle both paginated and non-paginated responses
        } catch (error) {
            console.error(error);
            toast.error('Failed to load locations');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={() => { }}>
            <DialogContent className="sm:max-w-md [&>button]:hidden"> {/* Hide close button to force selection */}
                <DialogHeader>
                    <DialogTitle className="text-center text-xl font-playfair text-ivy-primary">
                        Select Branch
                    </DialogTitle>
                    <DialogDescription className="text-center">
                        Please select the location for this Kiosk.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="w-8 h-8 animate-spin text-ivy-primary" />
                        </div>
                    ) : locations.length === 0 ? (
                        <div className="text-center text-slate-500 py-8">
                            No locations found.
                        </div>
                    ) : (
                        locations.map((loc) => (
                            <Button
                                key={loc.id}
                                variant="outline"
                                className="h-auto py-4 justify-start text-left hover:border-ivy-primary hover:bg-ivy-primary/5 group transition-all"
                                onClick={() => onSelect(loc)}
                            >
                                <div className="bg-slate-100 p-2 rounded-full mr-4 group-hover:bg-ivy-primary/10 transition-colors">
                                    <MapPin className="w-5 h-5 text-slate-500 group-hover:text-ivy-primary" />
                                </div>
                                <div>
                                    <div className="font-semibold text-slate-900 group-hover:text-ivy-primary">{loc.name}</div>
                                    {loc.address && (
                                        <div className="text-xs text-slate-500 font-normal">
                                            {typeof loc.address === 'string'
                                                ? loc.address
                                                : [loc.address.street, loc.address.city, loc.address.province].filter(Boolean).join(', ')
                                            }
                                        </div>
                                    )}
                                </div>
                            </Button>
                        ))
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
