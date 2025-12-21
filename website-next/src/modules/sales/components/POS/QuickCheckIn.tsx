'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Phone, QrCode, Delete, ArrowRight, Search, UserCheck, Keyboard, Calendar, Clock, User, MapPin, CheckCircle, X, Camera, RefreshCw, CreditCard, UserPlus, Wifi } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Html5Qrcode } from 'html5-qrcode';
import { motion } from 'framer-motion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import BookingStatusSelector from './BookingStatusSelector';
import BookingJourneyTracker from './BookingJourneyTracker';
import { useNFC } from '@/modules/nfc/hooks/useNFC';
import { verifyCardByUid } from '@/modules/nfc/actions/cardActions';
import ConsentSigningModal from './ConsentSigningModal';
import { useConsentForms } from '@/src/hooks/useConsentForms';

interface QuickCheckInProps {
    onCheckIn: (identifier: string, type: 'phone' | 'qr' | 'nfc') => void;
    onCheckout?: (booking: Booking) => void;
    onCreateWalkIn?: (phoneNumber: string) => void;
    searchQuery?: string;
    enableNFC?: boolean;
    filterCheckIn?: boolean;
    defaultLocationId?: string;
    className?: string;
}

interface Booking {
    id: string;
    bookingId: string;
    customer: {
        name: string;
        phone: string;
        email?: string;
    };
    startTime: string;
    status: 'pending' | 'confirmed' | 'checked-in' | 'in-service' | 'completed' | 'cancelled' | 'no-show';
    service: {
        id: string;
        name: string;
        price: number;
        duration: number;
    } | {
        id: string;
        name: string;
        price: number;
        duration: number;
    }[];
    location?: { id: string; name: string } | string;
    staff?: { id: string; name: string } | string;
    statusHistory?: {
        status: string;
        timestamp: string;
        updatedBy?: any;
        notes?: string;
    }[];
}

export default function QuickCheckIn({ onCheckIn, onCheckout, onCreateWalkIn, searchQuery, enableNFC = false, filterCheckIn = false, defaultLocationId, className }: QuickCheckInProps) {
    const [mode, setMode] = useState<'phone' | 'qr' | 'nfc'>('phone');
    const [inputValue, setInputValue] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const [cameras, setCameras] = useState<Array<{ id: string; label: string }>>([]);
    const [selectedCamera, setSelectedCamera] = useState<string>('');

    const { startScan, isScanning: isNFCScanning, isSupported: isNFCSupported, readerMode, connectBridge } = useNFC();

    const handleNFCRead = async (message: any, serialNumber: string) => {
        try {
            toast.info('Verifying card...');

            // Get location if possible
            let location: any = undefined;
            if (navigator.geolocation) {
                try {
                    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
                    });
                    location = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                } catch (e) {
                    console.warn('Could not get location for fraud detection', e);
                }
            }

            const result = await verifyCardByUid(serialNumber, location);
            if (result.success && result.card) {
                toast.success('Card verified!');
                onCheckIn(serialNumber, 'nfc');
            } else {
                toast.error(result.error || 'Invalid card');
            }
        } catch (error) {
            console.error('NFC Verification Error:', error);
            toast.error('Failed to verify card');
        }
    };

    const activateNFC = () => {
        if (!isNFCSupported && readerMode === 'native') {
            connectBridge();
            return;
        }
        startScan(handleNFCRead);
    };

    // Auto-start NFC scanning if bridge is connected and tab is active
    useEffect(() => {
        if (mode === 'nfc' && readerMode === 'bridge' && !isNFCScanning) {
            startScan(handleNFCRead);
        }
    }, [mode, readerMode, isNFCScanning]);

    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchResults, setSearchResults] = useState<Booking[]>([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Auto-focus on desktop when switching to phone mode
    useEffect(() => {
        if (mode === 'phone' && window.matchMedia('(min-width: 1024px)').matches) {
            inputRef.current?.focus();
        }
    }, [mode]);

    // Handle global search query
    useEffect(() => {
        if (searchQuery !== undefined) {
            setInputValue(searchQuery);

            const timer = setTimeout(() => {
                if (searchQuery.length >= 3) {
                    handleSubmit(searchQuery);
                } else if (searchQuery.length === 0) {
                    setSearchResults([]);
                    setHasSearched(false);
                }
            }, 500);

            return () => clearTimeout(timer);
        }
    }, [searchQuery]);

    const handleNumberClick = (num: string) => {
        setInputValue(prev => prev + num);
        inputRef.current?.focus();
    };

    const handleDelete = () => {
        setInputValue(prev => prev.slice(0, -1));
        inputRef.current?.focus();
    };

    const handleClear = () => {
        setInputValue('');
        setHasSearched(false);
        setSearchResults([]);
        inputRef.current?.focus();
    };

    const handleSubmit = async (overrideValue?: string) => {
        const searchValue = overrideValue || inputValue;
        if (searchValue.length < 3) {
            toast.error('Please enter a valid phone number or booking code (min 3 chars)');
            return;
        }

        setIsLoading(true);
        setHasSearched(false);
        setSearchResults([]);
        setSelectedBooking(null);

        try {
            const res = await fetch(`/api/bookings?search=${searchValue}`);
            if (!res.ok) throw new Error('Search failed');

            const data = await res.json();

            // Filter by Location if set
            let filteredResults = data;
            if (defaultLocationId) {
                filteredResults = filteredResults.filter((b: Booking) => {
                    if (!b.location) return true;
                    const bookingLocId = typeof b.location === 'string' ? b.location : b.location.id;
                    return bookingLocId === defaultLocationId;
                });
            }

            // Filter outcomes if requested
            const filteredData = filterCheckIn
                ? filteredResults.filter((b: Booking) => b.status === 'confirmed' || b.status === 'pending')
                : filteredResults;

            setSearchResults(filteredData);
            setHasSearched(true);

            if (filteredData.length === 0) {
                toast.info('No bookings found');
            } else if (filteredData.length === 1) {
                // Auto-open modal if single result
                setSelectedBooking(filteredData[0]);
                setIsModalOpen(true);
                toast.success(`Found booking for ${filteredData[0].customer.name}`);
            } else {
                toast.success(`Found ${filteredData.length} booking(s)`);
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to search bookings');
        } finally {
            setIsLoading(false);
        }
    };

    const { fetchFormsForServices, forms: consentForms, submitSignature, isLoading: isConsentLoading } = useConsentForms();
    const [currentConsentForm, setCurrentConsentForm] = useState<any>(null);
    const [unsignedConsents, setUnsignedConsents] = useState<any[]>([]);
    const [isConsentModalOpen, setIsConsentModalOpen] = useState(false);

    const handleCheckIn = async (booking: Booking) => {
        try {
            // 1. Check for required consent forms
            let serviceIds: string[] = [];
            if (Array.isArray(booking.service)) {
                serviceIds = booking.service.map(s => s.id);
            } else {
                serviceIds = [booking.service.id];
            }

            // Ideally we should check if they are already signed.
            // But for now, let's fetch forms. 
            // In a real scenario, useConsentForms should likely take bookingId and checking if signed.
            // But here we might just fetch simply.
            // Actually, we can fetch forms, and if any, show them sequentially.

            // To properly check status, we need an API. 
            // Assuming fetchFormsForServices returns all forms for these services.
            // We need to filter out ones already signed for THIS booking/customer.
            // Since we don't have that easily here without more api calls, 
            // let's assume we invoke the modal content and let it handle/or just show all for now (MVP).

            // Wait, we can fetch consents for the booking specifically if we had that endpoint ready in useConsentForms
            // But useConsentForms seems to fetch by serviceId.

            // Let's rely on a check logic:
            const forms = await getRequiredForms(booking);

            if (forms && forms.length > 0) {
                const unsigned = forms.filter((f: any) => !f.isSigned);

                if (unsigned.length > 0) {
                    setUnsignedConsents(unsigned);
                    setCurrentConsentForm(unsigned[0]);
                    setIsConsentModalOpen(true);
                    return;
                }
            }

            // 2. Proceed to check-in if no forms or all signed
            await performCheckIn(booking);

        } catch (e) {
            toast.error('Check-in failed');
        }
    };

    const performCheckIn = async (booking: Booking) => {
        const res = await fetch(`/api/bookings/${booking.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'checked-in' }),
        });
        if (!res.ok) throw new Error('Failed');

        toast.success('Checked in successfully');
        setIsModalOpen(false);
        handleSubmit(); // Refresh list
    }

    const getRequiredForms = async (booking: Booking) => {
        // Fetch required forms for this booking
        // We can use the endpoint /api/bookings/[id]/required-consents
        try {
            const res = await fetch(`/api/bookings/${booking.id}/required-consents`);
            if (!res.ok) return [];
            const data = await res.json();
            return data.consents || [];
        } catch (e) {
            console.error(e);
            return [];
        }
    }

    const handleSignWithSignature = async (formId: string, signature: string, answers: any) => {
        if (!selectedBooking) return;

        try {
            const success = await submitSignature(formId, signature, answers, selectedBooking.customer.phone);
            if (success) {
                // Remove signed form from queue
                // Current form is always unsignedConsents[0]
                const remaining = unsignedConsents.slice(1);

                if (remaining.length > 0) {
                    setUnsignedConsents(remaining);
                    setCurrentConsentForm(remaining[0]);
                    toast.info("Next form required...");
                } else {
                    setIsConsentModalOpen(false);
                    // All done
                    performCheckIn(selectedBooking);
                }
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to submit signature");
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    };

    const getServiceName = (service: Booking['service']) => {
        if (Array.isArray(service)) {
            return service.map(s => s.name).join(', ');
        }
        return service?.name || 'Unknown Service';
    };

    const renderBookingCard = (booking: Booking) => (
        <div
            key={booking.id}
            onClick={() => {
                setSelectedBooking(booking);
                setIsModalOpen(true);
            }}
            className={cn(
                "bg-white rounded-xl border p-4 transition-all shadow-sm hover:shadow-md w-full text-left cursor-pointer active:scale-[0.98]",
                booking.status === 'checked-in' ? "border-green-200 bg-green-50/30" : "border-gray-200 hover:border-ivy-primary"
            )}
        >
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                        <User className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-medium text-gray-900">{booking.customer.name}</h4>
                        <p className="text-xs text-gray-500">{booking.customer.phone}</p>
                    </div>
                </div>
                <div className="pointer-events-none">
                    <BookingStatusSelector
                        bookingId={booking.id}
                        currentStatus={booking.status}
                        onStatusChange={() => { }} // Read-only in card view
                        disabled={true}
                    />
                </div>
            </div>

            <div className="space-y-2 mb-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-[#0ABAB5]" />
                    <span>{format(new Date(booking.startTime), 'MMM d, HH:mm')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="w-4 flex justify-center text-[#0ABAB5] font-bold">•</span>
                    <span className="truncate">{getServiceName(booking.service)}</span>
                </div>
            </div>
        </div>
    );

    // Handle QR Scanner
    useEffect(() => {
        if (mode === 'qr') {
            Html5Qrcode.getCameras().then(devices => {
                if (devices && devices.length) {
                    setCameras(devices);
                    if (!selectedCamera) {
                        setSelectedCamera(devices[0].id);
                    }
                }
            }).catch(err => {
                console.error("Error getting cameras", err);
                toast.error("Could not access camera");
            });
        }

        return () => {
            if (scannerRef.current) {
                scannerRef.current.stop().catch(() => { });
                try {
                    scannerRef.current.clear();
                } catch (e) {
                    // ignore
                }
                scannerRef.current = null;
            }
        };
    }, [mode]);

    const toggleScanning = async () => {
        if (isScanning) {
            if (scannerRef.current) {
                try {
                    await scannerRef.current.stop();
                    scannerRef.current.clear();
                } catch (e) {
                    console.error("Failed to stop scanner", e);
                }
                scannerRef.current = null;
            }
            setIsScanning(false);
        } else {
            if (!selectedCamera) {
                toast.error("No camera selected");
                return;
            }
            try {
                const html5QrCode = new Html5Qrcode("reader");
                scannerRef.current = html5QrCode;
                await html5QrCode.start(
                    selectedCamera,
                    {
                        fps: 10,
                        qrbox: { width: 250, height: 250 },
                        aspectRatio: 1.0
                    },
                    (decodedText) => {
                        setInputValue(decodedText);
                        setMode('phone');
                        toggleScanning();
                        toast.success('QR Code scanned!');
                        handleSubmit(decodedText);
                    },
                    (errorMessage) => {
                        // Ignore errors
                    }
                );
                setIsScanning(true);
            } catch (err) {
                console.error("Error starting scanner", err);
                toast.error("Failed to start scanner");
                setIsScanning(false);
            }
        }
    };

    return (
        <div className="flex flex-col items-center justify-start h-full w-full p-4 bg-slate-50/50 overflow-y-auto">
            {/* Booking Details Dialog */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-xl p-0 overflow-hidden border-0 shadow-2xl">
                    <div className="bg-ivy-primary p-6 text-white text-center">
                        <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
                            <UserCheck className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-2xl font-playfair font-bold mb-1">Check In</h2>
                        <p className="text-ivy-primary-foreground/80">Confirm your booking details</p>
                    </div>

                    {selectedBooking && (
                        <div className="p-6 space-y-6">
                            {/* Customer Info */}
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-lg">
                                        {selectedBooking.customer.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-800">{selectedBooking.customer.name}</h3>
                                        <p className="text-slate-500">{selectedBooking.customer.phone}</p>
                                    </div>
                                </div>
                                <BookingStatusSelector
                                    bookingId={selectedBooking.id}
                                    currentStatus={selectedBooking.status}
                                    onStatusChange={() => {
                                        handleSubmit(); // Refresh data
                                        // setIsModalOpen(false); // Optional: close on status change?
                                    }}
                                />
                            </div>

                            {/* Booking Info */}
                            <div className="space-y-4">
                                <div className="flex gap-4">
                                    <div className="flex-1 bg-white border border-slate-200 rounded-xl p-4 flex flex-col items-center text-center gap-2 shadow-sm">
                                        <Calendar className="w-6 h-6 text-ivy-primary" />
                                        <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Date</span>
                                        <span className="font-medium text-slate-700">{format(new Date(selectedBooking.startTime), 'MMMM d, yyyy')}</span>
                                    </div>
                                    <div className="flex-1 bg-white border border-slate-200 rounded-xl p-4 flex flex-col items-center text-center gap-2 shadow-sm">
                                        <Clock className="w-6 h-6 text-ivy-primary" />
                                        <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Time</span>
                                        <span className="font-medium text-slate-700">{format(new Date(selectedBooking.startTime), 'HH:mm')}</span>
                                    </div>
                                </div>

                                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                                    <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-3">Service</div>
                                    <div className="flex items-start gap-3">
                                        <div className="mt-1 w-2 h-2 rounded-full bg-ivy-primary flex-shrink-0"></div>
                                        <span className="text-lg text-slate-800 font-medium leading-tight">{getServiceName(selectedBooking.service)}</span>
                                    </div>
                                    {selectedBooking.location && (
                                        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 text-slate-500 text-sm">
                                            <MapPin className="w-4 h-4" />
                                            <span>{typeof selectedBooking.location === 'string' ? selectedBooking.location : selectedBooking.location.name}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="pt-2 flex flex-col gap-3">
                                {(selectedBooking.status === 'confirmed' || selectedBooking.status === 'pending') ? (
                                    <Button
                                        className="w-full h-14 text-lg bg-[#0ABAB5] hover:bg-[#099995] text-white shadow-lg shadow-[#0ABAB5]/20"
                                        onClick={() => handleCheckIn(selectedBooking)}
                                    >
                                        <CheckCircle className="w-6 h-6 mr-2" />
                                        Check In Now
                                    </Button>
                                ) : (
                                    selectedBooking.status === 'checked-in' && (
                                        <div className="w-full h-14 flex items-center justify-center bg-green-100 text-green-700 rounded-md font-medium text-lg">
                                            <CheckCircle className="w-6 h-6 mr-2" />
                                            Already Checked In
                                        </div>
                                    )
                                )}

                                {(selectedBooking.status === 'in-service' || selectedBooking.status === 'completed' || selectedBooking.status === 'checked-in') && onCheckout && (
                                    <Button
                                        variant="outline"
                                        className="w-full h-12 border-slate-300 text-slate-700 hover:bg-slate-50"
                                        onClick={() => {
                                            onCheckout?.(selectedBooking);
                                            setIsModalOpen(false);
                                        }}
                                    >
                                        <CreditCard className="w-4 h-4 mr-2" />
                                        Quick Checkout
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Card className="w-full max-w-md shadow-lg border-slate-200 flex-shrink-0 mb-6">
                <CardHeader className="text-center pb-2">
                    <CardTitle className="text-2xl font-playfair text-ivy-primary">Quick Check-in</CardTitle>
                    <CardDescription>Enter phone number, booking code, or scan QR</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="phone" value={mode} onValueChange={(v) => setMode(v as 'phone' | 'qr' | 'nfc')} className="w-full">
                        <TabsList className={cn("grid w-full mb-6", enableNFC ? "grid-cols-3" : "grid-cols-2")}>
                            <TabsTrigger value="phone" className="flex items-center gap-2">
                                <Keyboard className="w-4 h-4" /> Manual
                            </TabsTrigger>
                            <TabsTrigger value="qr" className="flex items-center gap-2">
                                <QrCode className="w-4 h-4" /> QR Code
                            </TabsTrigger>
                            {enableNFC && (
                                <TabsTrigger value="nfc" className="flex items-center gap-2">
                                    <Wifi className="w-4 h-4" /> NFC
                                </TabsTrigger>
                            )}
                        </TabsList>

                        <TabsContent value="phone" className="space-y-6">
                            {/* Display */}
                            <div className="relative">
                                <Input
                                    ref={inputRef}
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    className="text-center text-2xl font-bold h-16 tracking-widest bg-white border-2 focus-visible:ring-ivy-primary pr-10"
                                    placeholder="Phone / Code"
                                    autoComplete="off"
                                />
                                {inputValue && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500"
                                        onClick={handleClear}
                                    >
                                        <X className="w-5 h-5" />
                                    </Button>
                                )}
                            </div>

                            {/* Keypad */}
                            <div className="grid grid-cols-3 gap-3">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                                    <Button
                                        key={num}
                                        variant="outline"
                                        className="h-16 text-2xl font-medium hover:bg-ivy-primary/10 hover:text-ivy-primary hover:border-ivy-primary transition-colors"
                                        onClick={() => handleNumberClick(num.toString())}
                                    >
                                        {num}
                                    </Button>
                                ))}
                                <Button
                                    variant="outline"
                                    className="h-16 text-xl font-medium text-slate-500 hover:bg-red-50 hover:text-red-500 hover:border-red-200"
                                    onClick={handleDelete}
                                >
                                    ⌫
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-16 text-2xl font-medium hover:bg-ivy-primary/10 hover:text-ivy-primary hover:border-ivy-primary"
                                    onClick={() => handleNumberClick('0')}
                                >
                                    0
                                </Button>
                                <Button
                                    className="h-16 text-xl font-bold bg-ivy-primary hover:bg-ivy-primary/90 text-white shadow-md shadow-ivy-primary/20"
                                    onClick={() => handleSubmit()}
                                >
                                    <ArrowRight className="w-6 h-6" />
                                </Button>
                            </div>
                        </TabsContent>

                        <TabsContent value="qr" className="flex flex-col items-center justify-center py-8 space-y-6">
                            <div className="relative w-full max-w-[320px] bg-slate-900 rounded-2xl overflow-hidden flex items-center justify-center shadow-inner border-4 border-slate-200 min-h-[320px]">
                                <div id="reader" className="w-full h-full absolute inset-0"></div>

                                {!isScanning && (
                                    <div className="flex flex-col items-center justify-center text-slate-400 w-full h-full absolute inset-0 bg-slate-900 z-10">
                                        <QrCode className="w-24 h-24 mb-4 opacity-50" />
                                        <p className="text-sm font-medium">Camera is off</p>
                                    </div>
                                )}

                                {isScanning && (
                                    <>
                                        {/* Scan Overlay Animation */}
                                        <motion.div
                                            initial={{ top: 0, opacity: 0 }}
                                            animate={{ top: "100%", opacity: [0, 1, 1, 0] }}
                                            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                                            className="absolute left-0 w-full h-0.5 bg-ivy-primary shadow-[0_0_8px_rgba(10,186,181,0.8)] z-20"
                                        />

                                        {/* Corner markers */}
                                        <div className="absolute top-8 left-8 w-8 h-8 border-t-4 border-l-4 border-ivy-primary rounded-tl-lg z-20"></div>
                                        <div className="absolute top-8 right-8 w-8 h-8 border-t-4 border-r-4 border-ivy-primary rounded-tr-lg z-20"></div>
                                        <div className="absolute bottom-8 left-8 w-8 h-8 border-b-4 border-l-4 border-ivy-primary rounded-bl-lg z-20"></div>
                                        <div className="absolute bottom-8 right-8 w-8 h-8 border-b-4 border-r-4 border-ivy-primary rounded-br-lg z-20"></div>
                                    </>
                                )}
                            </div>

                            <div className="w-full max-w-[320px] space-y-4">
                                {cameras.length > 0 && (
                                    <Select value={selectedCamera} onValueChange={setSelectedCamera} disabled={isScanning}>
                                        <SelectTrigger className="w-full bg-white">
                                            <Camera className="w-4 h-4 mr-2 text-slate-500" />
                                            <SelectValue placeholder="Select Camera" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {cameras.map(camera => (
                                                <SelectItem key={camera.id} value={camera.id}>
                                                    {camera.label || `Camera ${camera.id.slice(0, 5)}...`}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}

                                <Button
                                    size="lg"
                                    className={cn(
                                        "w-full font-medium transition-all duration-300",
                                        isScanning
                                            ? "bg-red-500 hover:bg-red-600 shadow-red-200"
                                            : "bg-ivy-primary hover:bg-ivy-primary/90 shadow-ivy-primary/20"
                                    )}
                                    onClick={toggleScanning}
                                >
                                    {isScanning ? (
                                        <>
                                            <X className="w-5 h-5 mr-2" /> Stop Scanning
                                        </>
                                    ) : (
                                        <>
                                            <RefreshCw className="w-5 h-5 mr-2" /> Start Camera
                                        </>
                                    )}
                                </Button>
                            </div>
                        </TabsContent>

                        <TabsContent value="nfc" className="flex flex-col items-center justify-center py-8 space-y-6">
                            <div className={cn(
                                "w-40 h-40 rounded-full flex items-center justify-center transition-all duration-500 border-4",
                                isNFCScanning
                                    ? "bg-ivy-primary/5 border-ivy-primary/30 shadow-[0_0_30px_rgba(10,186,181,0.2)]"
                                    : "bg-slate-50 border-slate-200"
                            )}>
                                <Wifi className={cn(
                                    "w-20 h-20 transition-all duration-500",
                                    isNFCScanning ? "text-ivy-primary animate-pulse" : "text-slate-300"
                                )} />
                            </div>

                            <div className="text-center space-y-2 max-w-[280px]">
                                <h3 className="font-playfair text-xl font-semibold text-gray-800">
                                    {isNFCScanning ? "Ready to Scan" : "NFC Reader Standby"}
                                </h3>
                                <p className="text-sm text-slate-500 leading-relaxed">
                                    {isNFCScanning
                                        ? "Please tap your membership card on the NFC reader to check in."
                                        : "Click the button below to activate the NFC reader."}
                                </p>
                            </div>

                            {!isNFCScanning && (
                                <Button
                                    onClick={activateNFC}
                                    size="lg"
                                    className="bg-ivy-primary hover:bg-ivy-primary/90 w-full max-w-[200px] shadow-lg shadow-ivy-primary/20"
                                >
                                    <Wifi className="w-4 h-4 mr-2" />
                                    {(!isNFCSupported && readerMode === 'native') ? "Connect Reader" : "Activate Reader"}
                                </Button>
                            )}

                            {!isNFCSupported && readerMode === 'native' && (
                                <div className="flex flex-col items-center gap-1 text-amber-600 bg-amber-50 px-4 py-2 rounded-lg text-sm text-center">
                                    <div className="flex items-center gap-2">
                                        <X className="w-4 h-4" />
                                        <span>Browser NFC not detected</span>
                                    </div>
                                    <p className="text-xs opacity-80">Connect bridge to use external reader</p>
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card >

            {/* Search Results */}
            {
                isLoading && (
                    <div className="w-full max-w-md p-8 text-center">
                        <div className="animate-spin w-8 h-8 border-4 border-ivy-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-slate-500">Searching bookings...</p>
                    </div>
                )
            }

            {
                !isLoading && hasSearched && searchResults.length === 0 && (
                    <div className="w-full max-w-md p-8 text-center bg-white rounded-xl border border-dashed border-slate-300">
                        <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <h3 className="font-medium text-gray-900">No bookings found</h3>
                        <p className="text-sm text-gray-500 mt-1 mb-4">Try a different phone number or code</p>

                        {onCreateWalkIn && inputValue.length >= 3 && !isNaN(Number(inputValue)) && (
                            <Button
                                variant="outline"
                                className="w-full border-ivy-primary text-ivy-primary hover:bg-ivy-primary/5"
                                onClick={() => onCreateWalkIn(inputValue)}
                            >
                                <UserPlus className="w-4 h-4 mr-2" />
                                Create Walk-in Order
                            </Button>
                        )}
                    </div>
                )
            }

            {
                !isLoading && hasSearched && searchResults.length > 0 && (
                    <div className="w-full max-w-md space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8">
                        <div className="flex items-center justify-between px-1">
                            <h3 className="font-medium text-gray-900">Search Results ({searchResults.length})</h3>
                            <p className="text-xs text-slate-500">Click to view details</p>
                        </div>
                        {searchResults.map(renderBookingCard)}
                    </div>
                )
            }
            {/* Consent Modal */}
            {selectedBooking && (
                <ConsentSigningModal
                    isOpen={isConsentModalOpen}
                    onClose={() => setIsConsentModalOpen(false)}
                    form={currentConsentForm}
                    customer={selectedBooking.customer}
                    onSign={handleSignWithSignature}
                />
            )}
        </div>
    );
}
