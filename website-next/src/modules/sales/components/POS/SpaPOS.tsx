'use client';

import React, { useState, useMemo, useEffect } from 'react';
import * as LucideIcons from 'lucide-react';
import { 
    Search, ShoppingCart, Plus, Minus, Trash2, CreditCard, User, Filter, Grid, List, X, 
    CalendarDays, ChevronDown, ChevronUp, ShoppingBag, PauseCircle,
    Sparkles, Activity, Scissors, Palette, Droplets, Heart, LayoutGrid, SprayCan, Flower2, Gem, Home, Wallet
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import useSWR from 'swr';
import { Skeleton } from '@/components/ui/skeleton';
import POSBookingList from './POSBookingList';
import POSOrderList from './POSOrderList';
import QuickCheckIn from './QuickCheckIn';
import PaymentModal from './PaymentModal';
import CustomerWalletModal from './CustomerWalletModal';
import { useRouter, useSearchParams } from 'next/navigation';
import PushNotificationBell from '@/components/PushNotificationBell';
import { useSession } from 'next-auth/react';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import BookingCalendar from '@/modules/service-ops/components/Dashboard/BookingCalendar';
import { format, parseISO } from 'date-fns';
import { lookupCustomer } from '@/modules/crm/actions/customerLookup';

import { getServiceImage, getProductImage } from '@/lib/image-fallback';

// --- Types ---
type ItemType = 'service' | 'product' | 'package';
type TabType = 'menu' | 'bookings' | 'orders' | 'checkin' | 'calendar';

interface POSItem {
    id: string;
    name: string;
    price: number;
    category: string;
    categoryName?: string; // Added for display
    image?: string;
    type: ItemType;
    duration?: number; // For services (minutes)
    stock?: number;    // For products
    originalCategory?: any; // For fallback logic
    // Package/Wallet specific
    isRedemption?: boolean;
    sourcePackageId?: string;
    items?: { item: string, total: number }[]; // For package definitions
    maxQuantity?: number;
}

interface CartItem extends POSItem {
    quantity: number;
    staffId?: string;
}

interface Category {
    id: string;
    name: string;
    type: ItemType | 'all';
    icon?: string;
}

interface ApiCategory {
    id: string;
    name: string;
    icon?: string;
    type: 'service' | 'product' | 'both';
}

interface CustomerInfo {
    id?: string;
    fullName: string;
    phone: string;
    email?: string;
    address?: string;
    dob?: string;
}

interface Staff {
    id: string;
    name: string;
    role?: string; // 'doctor' | 'nurse' | 'therapist' | 'receptionist'
    title?: any; // Localized string or string
    specialties?: string[];
}

// --- Mock Data ---
const MOCK_CATEGORIES: Category[] = [
    { id: 'all', name: 'All Items', type: 'all' },
    { id: 'facial', name: 'Facial Care', type: 'service' },
    { id: 'body', name: 'Body Therapy', type: 'service' },
    { id: 'massage', name: 'Massage', type: 'service' },
    { id: 'nails', name: 'Nails', type: 'service' },
    { id: 'hair', name: 'Hair Care', type: 'service' },
    { id: 'packages', name: 'Packages', type: 'package' },
    { id: 'skincare', name: 'Skincare', type: 'product' },
    { id: 'cosmetics', name: 'Cosmetics', type: 'product' },
    { id: 'wellness', name: 'Wellness', type: 'product' },
];

// --- Fetcher ---
const fetcher = (url: string) => fetch(url).then((res) => res.json());

const DynamicIcon = ({ name, className }: { name?: string, className?: string }) => {
    if (!name) return <LayoutGrid className={className} />;
    
    // Capitalize first letter to match Lucide component names if needed, 
    // but usually the DB should store "Sparkles" or "sparkles"
    // We try exact match first, then PascalCase
    const IconComponent = (LucideIcons as any)[name] || (LucideIcons as any)[name.charAt(0).toUpperCase() + name.slice(1)];
    
    if (!IconComponent) return <Gem className={className} />;
    
    return <IconComponent className={className} />;
};

const ImageWithFallback = ({ item }: { item: POSItem }) => {
    const [error, setError] = useState(false);
    
    // Calculate fallback image
    const fallbackSrc = useMemo(() => {
        if (item.type === 'service') {
            // Cast to Service type expected by getServiceImage
            // We construct a minimal Service object
            // CRITICAL: Pass image as null to force getServiceImage to return the category/icon fallback
            // instead of returning the broken service image again.
            const serviceObj: any = {
                image: null, 
                categoryId: item.category
            };
            return getServiceImage(serviceObj, item.originalCategory);
        } else {
            const productObj: any = {
                image: null
            };
            return getProductImage(productObj, item.originalCategory);
        }
    }, [item]);

    const displaySrc = (!item.image || error) ? fallbackSrc : item.image;

    return (
        <img 
            src={displaySrc} 
            alt={item.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
            onError={() => setError(true)}
        />
    );
};

export default function SpaPOS() {
    // State
    const router = useRouter();
    const searchParams = useSearchParams();
    const { data: session } = useSession();
    const activeTab = (searchParams.get('tab') as TabType) || 'menu';

    const setActiveTab = (tab: TabType) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('tab', tab);
        router.push(`?${params.toString()}`);
    };

    const { data: fetchedItems, error, isLoading } = useSWR<POSItem[]>('/api/pos/items', fetcher);
    const { data: apiCategoriesData } = useSWR<any>('/api/categories?limit=100&locale=vi&sort=order', fetcher);
    const { data: staffData } = useSWR<any>('/api/staff?limit=100', fetcher);
    const { data: locationsData } = useSWR<any>('/api/locations?limit=1', fetcher); // Fallback location
    const { data: moduleConfig } = useSWR('/api/globals/module-config', fetcher);
    
    const staffList = staffData?.docs || (Array.isArray(staffData) ? staffData : []) || [];
    
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedType, setSelectedType] = useState<'all' | 'service' | 'product' | 'package'>('all');
    const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({ fullName: 'Walk-in Customer', phone: '0000000000' });
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [showWalletModal, setShowWalletModal] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false); // Mobile cart toggle
    // const [activeTab, setActiveTab] = useState<TabType>('menu');
    const [currentBookingId, setCurrentBookingId] = useState<string | null>(null);
    const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
    const [involvedStaffIds, setInvolvedStaffIds] = useState<string[]>([]);
    const [defaultStaffId, setDefaultStaffId] = useState<string | undefined>(undefined);
    const [isCategoryExpanded, setIsCategoryExpanded] = useState(false);
    const [locationId, setLocationId] = useState<string | null>(null);

    // --- POS State Persistence ---
    const POS_STATE_KEY = 'pos_state_v1';

    // Load State
    useEffect(() => {
        const savedState = localStorage.getItem(POS_STATE_KEY);
        if (savedState) {
            try {
                const parsed = JSON.parse(savedState);
                if (parsed.cart && parsed.cart.length > 0) setCart(parsed.cart);
                if (parsed.customerInfo) setCustomerInfo(parsed.customerInfo);
                if (parsed.currentBookingId) setCurrentBookingId(parsed.currentBookingId);
                if (parsed.currentOrderId) setCurrentOrderId(parsed.currentOrderId);
                
                // Only show toast if there was meaningful data restored
                if (parsed.cart?.length > 0 || parsed.currentBookingId) {
                    toast.info("Restored previous session");
                }
            } catch (e) {
                console.error("Failed to restore POS state", e);
            }
        }
    }, []);

    // Save State
    useEffect(() => {
        const timeout = setTimeout(() => {
            // Only save if there is something to save
            if (cart.length > 0 || currentBookingId || currentOrderId || customerInfo.phone !== '0000000000') {
                const stateToSave = {
                    cart,
                    customerInfo,
                    currentBookingId,
                    currentOrderId,
                    updatedAt: new Date().toISOString()
                };
                localStorage.setItem(POS_STATE_KEY, JSON.stringify(stateToSave));
            } else {
                // If empty, clear it to avoid stale empty states if we want
                // But better to just leave it or remove if completely empty
                // localStorage.removeItem(POS_STATE_KEY); 
            }
        }, 1000); // Debounce 1s

        return () => clearTimeout(timeout);
    }, [cart, customerInfo, currentBookingId, currentOrderId]);

    // Clear State Helper
    const clearPosState = () => {
        localStorage.removeItem(POS_STATE_KEY);
    };

    // Clear search query when switching tabs
    useEffect(() => {
        setSearchQuery('');
    }, [activeTab]);

    // Set Location
    useEffect(() => {
        if (session?.user) {
            const userLoc = (session.user as any).location;
            if (userLoc) {
                setLocationId(typeof userLoc === 'string' ? userLoc : userLoc.id);
                return;
            }
        }
        // Fallback to first location if user has none
        if (locationsData?.docs?.length > 0) {
            setLocationId(locationsData.docs[0].id);
        }
    }, [session, locationsData]);



    // Derived State
    const items = useMemo(() => {
        const rawItems = (fetchedItems || []).filter(item => item && item.id && typeof item.id === 'string');
        // Deduplicate by ID
        const uniqueItems = new Map();
        rawItems.forEach(item => {
            if (!uniqueItems.has(item.id)) {
                uniqueItems.set(item.id, item);
            }
        });
        return Array.from(uniqueItems.values());
    }, [fetchedItems]);

    // Handle Quick Check-in via URL
    useEffect(() => {
        const bookingId = searchParams.get('bookingId');
        if (bookingId && bookingId !== currentBookingId && items.length > 0) {
            const loadBooking = async () => {
                try {
                    const res = await fetch(`/api/bookings/${bookingId}`);
                    const booking = await res.json();
                    
                    if (booking && booking.id) {
                        // 1. Set Customer
                        if (booking.customer) {
                            const cust = booking.customer;
                            setCustomerInfo({
                                fullName: cust.name || 'Unknown',
                                phone: cust.phone || '',
                                email: cust.email,
                                address: cust.address
                            });
                        }

                        // 2. Set Staff
                        const staffId = typeof booking.staff === 'object' ? booking.staff?.id : booking.staff;
                        if (staffId) {
                            setDefaultStaffId(staffId);
                        }

                        // 3. Add Service(s) to Cart
                        const services = Array.isArray(booking.service) ? booking.service : (booking.service ? [booking.service] : []);
                        
                        if (services.length > 0) {
                            setCart(prev => {
                                const newCart = [...prev];
                                let added = 0;

                                services.forEach((s: any) => {
                                    const sId = typeof s === 'object' ? s?.id : s;
                                    if (!sId) return;

                                    const serviceItem = items.find(i => i.id === sId);
                                    if (serviceItem) {
                                        // Check if already in cart
                                        if (!newCart.some(i => i.id === sId)) {
                                            newCart.push({ ...serviceItem, quantity: 1, staffId });
                                            added++;
                                        }
                                    }
                                });
                                
                                if (added > 0) {
                                    toast.success(`${added} service(s) loaded`);
                                }
                                return newCart;
                            });
                        }
                        
                        setCurrentBookingId(booking.id);
                        // Open cart on mobile or ensure we are ready to checkout
                        if (window.innerWidth < 768) setIsCartOpen(true);
                    }
                } catch (error) {
                    console.error("Error loading booking:", error);
                    toast.error("Failed to load booking details");
                }
            };
            loadBooking();
        }
    }, [searchParams, items, currentBookingId]);

    // Dynamic Categories
    const categories = useMemo(() => {
        // Group by category name to merge duplicates (e.g. "Facial" service vs "Facial" product)
        const categoryMap = new Map<string, { id: string, name: string, types: Set<string> }>();

        items.forEach(item => {
            const catName = item.categoryName || item.category;
            if (!catName) return;

            if (!categoryMap.has(catName)) {
                categoryMap.set(catName, {
                    id: catName, // Use name as ID for merged categories
                    name: catName,
                    types: new Set([item.type])
                });
            } else {
                categoryMap.get(catName)?.types.add(item.type);
            }
        });

        // Create a map of name -> icon from apiCategories
        const iconMap = new Map<string, string>();
        
        // Handle PayloadCMS paginated response (data.docs) or direct array
        const categoryDocs = apiCategoriesData?.docs || (Array.isArray(apiCategoriesData) ? apiCategoriesData : []);
        
        if (categoryDocs) {
            categoryDocs.forEach((c: any) => {
                if (c && c.icon) iconMap.set(c.name, c.icon);
            });
        }

        const mergedCats = Array.from(categoryMap.values()).map(cat => ({
            id: cat.id,
            name: cat.name,
            type: cat.types.size > 1 ? 'all' : Array.from(cat.types)[0] as ItemType | 'all',
            icon: iconMap.get(cat.name) || 
                  (cat.name === 'Packages' ? 'Package' : 
                   cat.name === 'Service' ? 'Sparkles' : 
                   cat.name === 'Product' ? 'ShoppingBag' : undefined)
        }));
        
        return [
            { id: 'all', name: 'All Items', type: 'all', icon: 'LayoutGrid' },
            ...mergedCats.sort((a, b) => a.name.localeCompare(b.name))
        ];
    }, [items, apiCategoriesData]);
    
    const filteredItems = useMemo(() => {
        return items.filter(item => {
            const matchesSearch = (item.name || '').toLowerCase().includes(searchQuery.toLowerCase());
            
            // Match against category name since we're using that as the ID now
            const itemCatName = item.categoryName || item.category;
            const matchesCategory = selectedCategory === 'all' || itemCatName === selectedCategory;
            
            const matchesType = selectedType === 'all' || item.type === selectedType;
            return matchesSearch && matchesCategory && matchesType;
        });
    }, [items, searchQuery, selectedCategory, selectedType]);

    const { data: financeSettings } = useSWR('/api/globals/finance-settings', fetcher);
    const taxRate = financeSettings?.tax?.enableTax ? (financeSettings?.tax?.taxRate || 0) : 0;
    const taxName = financeSettings?.tax?.taxName || 'Tax';

    const subTotal = useMemo(() => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }, [cart]);

    const taxAmount = useMemo(() => {
        return subTotal * (taxRate / 100);
    }, [subTotal, taxRate]);

    const finalTotal = subTotal + taxAmount;

    // Sync involved staff from cart
    useEffect(() => {
        const staffIds = new Set<string>();
        if (defaultStaffId) staffIds.add(defaultStaffId);
        
        cart.forEach(item => {
            if (item.staffId) staffIds.add(item.staffId);
        });
        
        setInvolvedStaffIds(Array.from(staffIds));
    }, [cart, defaultStaffId]);

    // Handlers
    const addToCart = (item: POSItem & { staffId?: string }) => {
        setCart(prev => {
            // Redemption items are always unique entries to track source package
            if (item.isRedemption) {
                 // Generate a unique ID for the cart entry to avoid collisions
                 const uniqueId = `redeem-${item.id}-${Date.now()}`;
                 return [...prev, { ...item, id: uniqueId, quantity: 1, staffId: item.staffId }];
            }

            const existing = prev.find(i => i.id === item.id && !i.isRedemption);
            if (existing) {
                return prev.map(i => i.id === item.id && !i.isRedemption ? { ...i, quantity: i.quantity + 1, staffId: item.staffId || i.staffId } : i);
            }
            return [...prev, { ...item, quantity: 1, staffId: item.staffId }];
        });
        toast.success(`Added ${item.name} to cart`);
    };

    const updateQuantity = (itemId: string, delta: number) => {
        setCart(prev => {
            return prev.map(item => {
                if (item.id === itemId) {
                    const newQty = item.quantity + delta;
                    if (item.maxQuantity && newQty > item.maxQuantity) {
                        toast.error(`Max quantity is ${item.maxQuantity}`);
                        return item;
                    }
                    return newQty > 0 ? { ...item, quantity: newQty } : item;
                }
                return item;
            });
        });
    };

    const updateItemStaff = (itemId: string, staffId: string) => {
        setCart(prev => prev.map(item => 
            item.id === itemId ? { ...item, staffId } : item
        ));
    };

    const getEligibleStaff = (item: CartItem) => {
        const lowerName = (item.name || '').toLowerCase();
        const lowerCat = (item.categoryName || item.category || '').toLowerCase();
        
        // Filter for Doctors
        if (lowerName.includes('tiêm') || lowerName.includes('botox') || lowerName.includes('filler') || lowerName.includes('meso') || lowerName.includes('bác sĩ')) {
            const doctors = staffList.filter((s: Staff) => 
                s.role === 'doctor' || 
                (s.name || '').toLowerCase().includes('bác sĩ') || 
                (s.name || '').toLowerCase().includes('dr') ||
                s.specialties?.some(sp => (sp || '').toLowerCase().includes('medical') || (sp || '').toLowerCase().includes('tiêm'))
            );
            return doctors.length > 0 ? doctors : staffList; // Fallback to all if no doctors found
        }
        
        return staffList;
    };

    const handleBookingCheckIn = (booking: any) => {
        // 1. Set Customer Info
        setCustomerInfo({
            fullName: booking.customer.name,
            phone: booking.customer.phone,
            email: booking.customer.email,
            dob: booking.customer.dob,
        });
        
        // 2. Set Booking ID
        setCurrentBookingId(booking.id);

        // 3. Set Staff Info
        if (booking.staff) {
            const staffId = typeof booking.staff === 'string' ? booking.staff : booking.staff.id;
            setDefaultStaffId(staffId);
            // involvedStaffIds will be calculated from cart items
        } else {
            setDefaultStaffId(undefined);
        }

        // 4. Add Service(s) to Cart
        const services = Array.isArray(booking.service) ? booking.service : [booking.service];

        services.forEach((svc: any) => {
            if (!svc) return;
            
            const serviceItem = items.find(i => i.id === svc.id);
            const staffId = typeof booking.staff === 'string' ? booking.staff : booking.staff?.id;
            
            if (serviceItem) {
                addToCart({ ...serviceItem, staffId });
            } else {
                // Fallback if service not in POS list yet
                addToCart({
                    id: svc.id,
                    name: svc.name,
                    price: svc.price,
                    category: 'service',
                    type: 'service',
                    duration: svc.duration,
                    staffId
                });
            }
        });

        // 3. Switch back to Menu tab to add more items or checkout
        setActiveTab('menu');
        toast.success(`Checked in ${booking.customer.name}`);
    };

    const handleResumeOrder = (order: any) => {
        // 1. Set Customer Info
        setCustomerInfo({
            fullName: order.customerInfo.fullName,
            phone: order.customerInfo.phone,
            email: order.customerInfo.email,
            dob: order.customerInfo.dob,
        });

        // 2. Set Order ID & Booking ID
        setCurrentOrderId(order.id);
        if (order.booking) {
            setCurrentBookingId(order.booking.id || order.booking);
            // Note: We might need to fetch booking details to get staff if not in order
        }

        // 3. Set Staff Info from Order Tips if available
        if (order.tips && order.tips.length > 0) {
             const staffIds = order.tips.map((t: any) => typeof t.staff === 'string' ? t.staff : t.staff.id);
             setInvolvedStaffIds(staffIds);
             if (staffIds.length === 1) setDefaultStaffId(staffIds[0]);
        }

        // 4. Populate Cart
        const newCart: CartItem[] = order.items.map((item: any) => {
            // Try to find item in catalog to get details like image/category
            const catalogItem = items.find(i => 
                (item.type === 'service' && i.id === (item.service?.id || item.service)) ||
                (item.type === 'product' && i.id === (item.product?.id || item.product))
            );

            return {
                id: item.type === 'service' ? (item.service?.id || item.service) : (item.product?.id || item.product),
                name: catalogItem?.name || 'Unknown Item',
                price: item.price,
                quantity: item.quantity,
                type: item.type,
                category: catalogItem?.category || 'unknown',
                image: catalogItem?.image,
                duration: catalogItem?.duration,
            };
        });

        setCart(newCart);
        setActiveTab('menu');
        toast.success(`Resumed order #${order.id.slice(-6)}`);
    };

    const removeFromCart = (itemId: string) => {
        setCart(prev => prev.filter(i => i.id !== itemId));
    };

    const handleCheckout = () => {
        if (cart.length === 0) {
            toast.error('Cart is empty');
            return;
        }
        setIsPaymentModalOpen(true);
    };

    const processPayment = async (paymentData: any) => {
        if (!locationId) {
            toast.error('No location assigned. Cannot process order.');
            return;
        }

        setIsPaymentModalOpen(false);
        setIsCheckingOut(true);
        try {
            let response;
            const orderData = {
                items: cart.map(item => ({
                    type: item.type,
                    [item.type]: item.isRedemption ? (item.id.startsWith('redeem-') ? item.id.split('-')[1] : item.id) : item.id,
                    quantity: item.quantity,
                    price: item.price,
                    staff: item.staffId, // Add staff if selected
                    isRedemption: item.isRedemption,
                    sourcePackage: item.sourcePackageId
                })),
                customerInfo: customerInfo,
                total: paymentData.finalTotal,
                booking: currentBookingId,
                status: 'completed',
                tips: paymentData.tips,
                totalTip: paymentData.totalTip,
                paymentMethod: paymentData.paymentMethod,
                location: locationId,
                source: 'pos'
            };

            if (currentOrderId) {
                // Update existing order
                response = await fetch(`/api/orders/${currentOrderId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData),
                });
            } else {
                // Create new order
                response = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData),
                });
            }

            if (!response.ok) {
                throw new Error('Failed to process order');
            }

            const order = await response.json();
            toast.success(`Order #${order.id} completed successfully!`);
            setCart([]);
            setCustomerInfo({ fullName: 'Walk-in Customer', phone: '0000000000' });
            setCurrentBookingId(null);
            setCurrentOrderId(null);
            clearPosState(); // Clear local storage
        } catch (error) {
            console.error('Checkout error:', error);
            toast.error('Failed to process checkout');
        } finally {
            setIsCheckingOut(false);
        }
    };

    const handleHoldOrder = async () => {
        if (cart.length === 0) return;
        if (!locationId) {
            toast.error('No location assigned. Cannot hold order.');
            return;
        }

        setIsCheckingOut(true);
        try {
            let response;
            const orderData = {
                items: cart.map(item => ({
                    type: item.type,
                    [item.type]: item.isRedemption ? (item.id.startsWith('redeem-') ? item.id.split('-')[1] : item.id) : item.id,
                    quantity: item.quantity,
                    price: item.price,
                    staff: item.staffId, // Add staff if selected
                    isRedemption: item.isRedemption,
                    sourcePackage: item.sourcePackageId
                })),
                customerInfo: customerInfo,
                total: finalTotal,
                subTotal: subTotal,
                taxTotal: taxAmount,
                booking: currentBookingId,
                status: 'pending', // Hold means pending
                location: locationId,
                source: 'pos'
            };

            if (currentOrderId) {
                response = await fetch(`/api/orders/${currentOrderId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData),
                });
            } else {
                response = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData),
                });
            }

            if (!response.ok) throw new Error('Failed to hold order');

            const order = await response.json();
            toast.success(`Order #${order.id} held successfully`);
            setCart([]);
            setCustomerInfo({ fullName: 'Walk-in Customer', phone: '0000000000' });
            setCurrentBookingId(null);
            setCurrentOrderId(null);
            clearPosState(); // Clear local storage
        } catch (error) {
            console.error(error);
            toast.error('Failed to hold order');
        } finally {
            setIsCheckingOut(false);
        }
    };

    const handleQuickCheckIn = async (identifier: string, type: 'phone' | 'qr' | 'nfc') => {
        const typeLabel = type === 'phone' ? 'phone' : type === 'qr' ? 'QR code' : 'NFC Card';
        toast.info(`Searching for ${typeLabel}: ${identifier}`);
        
        try {
            const result = await lookupCustomer(identifier, type);
            
            if (result.success && result.customer) {
                const cust = result.customer as any;
                const fullName = cust.fullName || cust.name;
                
                toast.success(`Customer found: ${fullName}`);
                
                // Set customer info
                setCustomerInfo({
                    fullName: fullName,
                    phone: cust.phone,
                    email: cust.email || undefined,
                    id: cust.id
                });

                // If bookings found, show them or switch to bookings tab
                if (result.bookings && result.bookings.length > 0) {
                    // TODO: Load bookings into state or show selection modal
                    // For now, just switch to bookings tab
                    setActiveTab('bookings');
                    // Ideally we would filter the booking list here
                } else {
                    // No bookings, maybe create walk-in?
                    toast.info('No upcoming bookings found. Creating walk-in?');
                    setActiveTab('menu'); // Go to menu to create order
                }
            } else {
                toast.error(result.error || 'Customer not found');
            }
        } catch (error) {
            console.error(error);
            toast.error('Check-in failed');
        }
    };

    const handleQuickCheckout = (booking: any) => {
        // 1. Set Customer Info
        setCustomerInfo({
            fullName: booking.customer.name,
            phone: booking.customer.phone,
            email: booking.customer.email
        });

        // 2. Add items to cart
        const services = Array.isArray(booking.service) ? booking.service : [booking.service];
        
        // Clear cart first? Or append? Let's append for now, but maybe warn user if cart not empty.
        if (cart.length > 0) {
            if (!confirm('Current cart is not empty. Add booking items to current cart?')) {
                return;
            }
        }

        services.forEach((svc: any) => {
            const item: POSItem = {
                id: svc.id,
                name: svc.name,
                price: svc.price,
                category: 'service', // Default
                type: 'service',
                duration: svc.duration
            };
            addToCart(item);
        });

        // 3. Switch to Menu/Cart view
        setActiveTab('menu');
        toast.success('Booking loaded into cart');
    };

    const handleCreateWalkIn = (phoneNumber: string) => {
        setCustomerInfo(prev => ({
            ...prev,
            phone: phoneNumber,
            fullName: 'Walk-in Customer' // Placeholder
        }));
        setActiveTab('menu');
        setShowCustomerModal(true); // Open modal to fill details
        toast.info('Please update customer details');
    };

    // Format Currency
    const formatCurrency = (amount: number) => {
        const rawCurrency = financeSettings?.currency;
        const currencyCode = (typeof rawCurrency === 'object' && rawCurrency !== null) 
            ? (rawCurrency.code || rawCurrency.id || 'CAD') 
            : (rawCurrency || 'CAD');
        
        // Custom formatting to add space
        const formatted = new Intl.NumberFormat('en-US', { 
            style: 'currency', 
            currency: currencyCode,
            currencyDisplay: 'symbol'
        }).format(amount);

        // Insert space between symbol and number if not present (for CAD/USD)
        // Regex looks for Symbol followed immediately by digit
        return formatted.replace(/^(\D+)(\d)/, '$1 $2');
    };

    const searchCustomer = async (phone: string) => {
        if (!phone || phone.length < 3) {
            toast.error('Please enter a valid phone number');
            return;
        }
        try {
            const res = await fetch(`/api/customers?where[phone][equals]=${phone}`);
            const data = await res.json();
            if (data.docs && data.docs.length > 0) {
                const customer = data.docs[0];
                setCustomerInfo({
                    fullName: customer.fullName,
                    phone: customer.phone,
                    email: customer.email,
                    address: customer.address,
                    dob: customer.dob,
                });
                toast.success('Customer found!');
            } else {
                toast.info('Customer not found. Please enter details.');
            }
        } catch (e) {
            console.error(e);
            toast.error('Error searching customer');
        }
    };

    return (
        <div className="flex h-screen bg-[#FFFAFB] text-[#2B2C28] font-sans overflow-hidden">
            {/* --- Left Side: Menu & Catalog --- */}
            <div className="flex-1 flex flex-col border-r border-gray-200 min-w-0">
                {/* Header */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 gap-4 shadow-sm z-20 relative">
                    <div className="flex items-center gap-4 flex-1">
                        <button 
                            onClick={() => router.push('/webapp/dashboard')}
                            className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                            title="Back to Dashboard"
                        >
                            <Home className="w-5 h-5" />
                        </button>

                        <div className="flex bg-gray-100 p-1 rounded-lg flex-shrink-0">
                            <button
                                onClick={() => setActiveTab('menu')}
                                className={cn(
                                    "px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2",
                                    activeTab === 'menu' 
                                        ? "bg-white text-[#0ABAB5] shadow-sm" 
                                        : "text-gray-500 hover:text-gray-700"
                                )}
                            >
                                <Grid className="w-4 h-4" />
                                Menu
                            </button>
                            <button
                                onClick={() => setActiveTab('bookings')}
                                className={cn(
                                    "px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2",
                                    activeTab === 'bookings' 
                                        ? "bg-white text-[#0ABAB5] shadow-sm" 
                                        : "text-gray-500 hover:text-gray-700"
                                )}
                            >
                                <List className="w-4 h-4" />
                                Bookings
                            </button>
                            <button
                                onClick={() => setActiveTab('calendar')}
                                className={cn(
                                    "px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2",
                                    activeTab === 'calendar' 
                                        ? "bg-white text-[#0ABAB5] shadow-sm" 
                                        : "text-gray-500 hover:text-gray-700"
                                )}
                            >
                                <CalendarDays className="w-4 h-4" />
                                Calendar
                            </button>
                            <button
                                onClick={() => setActiveTab('orders')}
                                className={cn(
                                    "px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2",
                                    activeTab === 'orders' 
                                        ? "bg-white text-[#0ABAB5] shadow-sm" 
                                        : "text-gray-500 hover:text-gray-700"
                                )}
                            >
                                <ShoppingBag className="w-4 h-4" />
                                Orders
                            </button>
                            <button
                                onClick={() => setActiveTab('checkin')}
                                className={cn(
                                    "px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2",
                                    activeTab === 'checkin' 
                                        ? "bg-white text-[#0ABAB5] shadow-sm" 
                                        : "text-gray-500 hover:text-gray-700"
                                )}
                            >
                                <User className="w-4 h-4" />
                                Check-in
                            </button>
                        </div>

                        <div className="flex items-center gap-2 flex-1">
                            <Search className="w-5 h-5 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder={
                                    activeTab === 'menu' ? "Search services or products..." :
                                    activeTab === 'bookings' ? "Search bookings..." :
                                    activeTab === 'orders' ? "Search orders..." :
                                    "Search..."
                                }
                                className="w-full p-2 outline-none text-lg bg-transparent"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    
                    {activeTab === 'menu' && (
                        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
                            <button 
                                onClick={() => setSelectedType('all')}
                                className={cn("px-3 py-1.5 rounded-md text-xs font-medium transition-all", selectedType === 'all' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900")}
                            >
                                All
                            </button>
                            <button 
                                onClick={() => setSelectedType('service')}
                                className={cn("px-3 py-1.5 rounded-md text-xs font-medium transition-all", selectedType === 'service' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900")}
                            >
                                Services
                            </button>
                            <button 
                                onClick={() => setSelectedType('product')}
                                className={cn("px-3 py-1.5 rounded-md text-xs font-medium transition-all", selectedType === 'product' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900")}
                            >
                                Products
                            </button>
                            <button 
                                onClick={() => setSelectedType('package')}
                                className={cn("px-3 py-1.5 rounded-md text-xs font-medium transition-all", selectedType === 'package' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900")}
                            >
                                Packages
                            </button>
                        </div>
                    )}
                    <div className="flex items-center gap-2">
                        <LanguageSwitcher />
                        <ThemeToggle />
                        <PushNotificationBell />
                    </div>
                </header>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto bg-gray-50/50 pb-24 md:pb-0">
                    {activeTab === 'menu' ? (
                        <>
                            {/* Categories */}
                            <div className="p-4 border-b border-gray-100 bg-white sticky top-0 z-10">
                                <div className="flex items-start gap-2">
                                    <div className={cn(
                                        "flex-1 flex gap-2 transition-all",
                                        isCategoryExpanded ? "flex-wrap" : "overflow-x-auto no-scrollbar"
                                    )}>
                                        {categories.filter(c => selectedType === 'all' || c.type === 'all' || c.type === selectedType).map(cat => (
                                            <button
                                                key={cat.id}
                                                onClick={() => setSelectedCategory(cat.id)}
                                                className={cn(
                                                    "px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap border flex items-center gap-2 flex-shrink-0",
                                                    selectedCategory === cat.id 
                                                        ? "bg-[#0ABAB5] text-white border-[#0ABAB5] shadow-md shadow-[#0ABAB5]/20" 
                                                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-[#0ABAB5]/30 hover:text-[#0ABAB5]"
                                                )}
                                            >
                                                <DynamicIcon name={cat.icon} className="w-4 h-4" />
                                                <span>{cat.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                    <button 
                                        onClick={() => setIsCategoryExpanded(!isCategoryExpanded)}
                                        className="p-2 rounded-full hover:bg-gray-100 text-gray-500 flex-shrink-0 transition-colors"
                                        title={isCategoryExpanded ? "Collapse categories" : "Expand categories"}
                                    >
                                        {isCategoryExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            {/* Items Grid */}
                            <div className="p-4">
                                {isLoading ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                        {[...Array(8)].map((_, i) => (
                                            <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 h-full flex flex-col gap-3">
                                                <div className="w-full aspect-[4/3] bg-gray-100 rounded-lg animate-pulse" />
                                                <div className="space-y-2">
                                                    <Skeleton className="h-4 w-3/4" />
                                                    <Skeleton className="h-4 w-1/2" />
                                                </div>
                                                <div className="flex justify-between items-center mt-auto pt-2">
                                                    <Skeleton className="h-6 w-20" />
                                                    <Skeleton className="h-8 w-8 rounded-full" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                        {filteredItems.map(item => (
                                            <div 
                                                key={item.id}  
                                                onClick={() => addToCart(item)}
                                                className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden flex flex-row md:flex-col h-24 md:h-full"
                                            >
                                                <div className="w-24 md:w-full md:aspect-[4/3] bg-gray-100 relative overflow-hidden shrink-0">
                                                    {/* Image with Fallback */}
                                                    <ImageWithFallback item={item} />
                                                    {item.type === 'service' && item.duration && (
                                                        <span className="absolute top-2 right-2 bg-black/60 text-white text-[10px] font-bold px-2 py-1 rounded-full backdrop-blur-md hidden md:block">
                                                            {item.duration} min
                                                        </span>
                                                    )}
                                                    {item.type === 'product' && (
                                                        <span className="absolute top-2 right-2 bg-white/90 text-gray-800 text-[10px] font-bold px-2 py-1 rounded-full backdrop-blur-md shadow-sm hidden md:block">
                                                            Product
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="p-3 md:p-4 flex flex-col flex-1 justify-between">
                                                    <div>
                                                        <h3 className="font-medium text-gray-900 line-clamp-2 mb-1 md:mb-2 text-sm group-hover:text-[#0ABAB5] transition-colors">{item.name}</h3>
                                                        <div className="text-xs text-gray-500 mb-1">{item.categoryName}</div>
                                                    </div>
                                                    <div className="flex items-center justify-between mt-auto">
                                                        <span className="text-[#0ABAB5] font-bold text-base md:text-lg">{formatCurrency(item.price)}</span>
                                                        <button className="w-8 h-8 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center group-hover:bg-[#0ABAB5] group-hover:text-white transition-all shadow-sm">
                                                            <Plus className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    ) : activeTab === 'bookings' ? (
                        /* Bookings List View */
                        <POSBookingList onCheckIn={handleBookingCheckIn} searchQuery={searchQuery} />
                    ) : activeTab === 'calendar' ? (
                        /* Calendar View */
                        <div className="h-full overflow-hidden">
                            <BookingCalendar />
                        </div>
                    ) : activeTab === 'orders' ? (
                        /* Orders List View */
                        <POSOrderList onResume={handleResumeOrder} searchQuery={searchQuery} />
                    ) : (
                        /* Check-in View */
                        <QuickCheckIn 
                            onCheckIn={handleQuickCheckIn} 
                            onCheckout={handleQuickCheckout}
                            onCreateWalkIn={handleCreateWalkIn}
                            searchQuery={searchQuery}
                            enableNFC={moduleConfig?.enableNFC}
                        />
                    )}
                </div>
            </div>

            {/* Mobile Cart Toggle Bar */}
            {!isCartOpen && (
                <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20 flex items-center justify-between safe-area-bottom">
                    <div className="flex flex-col">
                        <span className="text-sm text-gray-500">{cart.reduce((acc, item) => acc + item.quantity, 0)} items</span>
                        <span className="text-lg font-bold text-[#0ABAB5]">{formatCurrency(finalTotal)}</span>
                    </div>
                    <button 
                        onClick={() => setIsCartOpen(true)}
                        className="bg-[#0ABAB5] text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-[#0ABAB5]/20"
                    >
                        <ShoppingCart className="w-5 h-5" />
                        View Cart
                    </button>
                </div>
            )}

            {/* --- Right Side: Cart & Checkout --- */}
            <div className={cn(
                "bg-white flex flex-col shadow-xl z-30 transition-transform duration-300",
                "fixed inset-0 md:relative md:inset-auto md:w-[400px] md:translate-x-0",
                isCartOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
            )}>
                {/* Customer Info */}
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div className="flex items-center gap-3">
                        {/* Mobile Close Button */}
                        <button 
                            onClick={() => setIsCartOpen(false)}
                            className="md:hidden p-2 -ml-2 text-gray-500 hover:text-gray-700"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="w-10 h-10 rounded-full bg-[#0ABAB5]/10 flex items-center justify-center text-[#0ABAB5]">
                            <User className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-900">{customerInfo.fullName}</p>
                            <p className="text-xs text-gray-500">{customerInfo.phone}</p>
                            {customerInfo.dob && (
                                <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                                    <CalendarDays className="w-3 h-3" />
                                    {format(new Date(customerInfo.dob), 'dd/MM/yyyy')}
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {customerInfo.id && (
                            <button 
                                onClick={() => setShowWalletModal(true)}
                                className="p-2 text-[#0ABAB5] hover:bg-[#0ABAB5]/10 rounded-full transition-colors"
                                title="My Wallet"
                            >
                                <Wallet className="w-5 h-5" />
                            </button>
                        )}
                        <button 
                            onClick={() => setShowCustomerModal(true)}
                            className="text-[#0ABAB5] text-sm font-medium hover:underline"
                        >
                            Change
                        </button>
                    </div>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                            <ShoppingCart className="w-12 h-12 opacity-20" />
                            <p>Cart is empty</p>
                        </div>
                    ) : (
                        cart.map(item => (
                            <div key={item.id} className="flex gap-3">
                                <div className="w-16 h-16 rounded-lg bg-gray-100 flex-shrink-0 flex items-center justify-center text-xl overflow-hidden">
                                    <ImageWithFallback item={item} />
                                </div>
                                <div className="flex-1 flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <div className="flex flex-col">
                                            <h4 className="font-medium text-gray-900 line-clamp-1">{item.name}</h4>
                                            {item.isRedemption && (
                                                <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full w-fit mt-0.5">
                                                    Redeemed
                                                </span>
                                            )}
                                        </div>
                                        <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                    
                                    {/* Staff Selection */}
                                    <div className="mt-1">
                                        <select 
                                            className="w-full text-xs p-1 border border-gray-200 rounded bg-gray-50 text-gray-600 outline-none focus:border-[#0ABAB5] focus:ring-1 focus:ring-[#0ABAB5]"
                                            value={item.staffId || ''}
                                            onChange={(e) => updateItemStaff(item.id, e.target.value)}
                                        >
                                            <option value="">Select Staff</option>
                                            {getEligibleStaff(item).map((staff: Staff) => {
                                                const displayTitle = staff.title?.vi || staff.title?.en || staff.title || staff.role || '';
                                                return (
                                                    <option key={staff.id} value={staff.id}>
                                                        {staff.name} {displayTitle ? `(${displayTitle})` : ''}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                        <span className="text-[#0ABAB5] font-medium">{formatCurrency(item.price * item.quantity)}</span>
                                        <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                                            <button 
                                                onClick={() => updateQuantity(item.id, -1)}
                                                className="w-6 h-6 rounded bg-white shadow-sm flex items-center justify-center hover:bg-gray-100"
                                            >
                                                <Minus className="w-3 h-3" />
                                            </button>
                                            <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                                            <button 
                                                onClick={() => updateQuantity(item.id, 1)}
                                                className="w-6 h-6 rounded bg-white shadow-sm flex items-center justify-center hover:bg-gray-100"
                                            >
                                                <Plus className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer: Totals & Action */}
                <div className="p-6 bg-gray-50 border-t border-gray-200 space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>Subtotal</span>
                            <span>{formatCurrency(subTotal)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>{taxName} ({taxRate}%)</span>
                            <span>{formatCurrency(taxAmount)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                            <span>Total</span>
                            <span>{formatCurrency(finalTotal)}</span>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button 
                            onClick={handleHoldOrder}
                            disabled={cart.length === 0 || isCheckingOut}
                            className="flex-1 py-4 bg-white border border-[#0ABAB5] text-[#0ABAB5] hover:bg-gray-50 disabled:bg-gray-100 disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all"
                        >
                            <PauseCircle className="w-5 h-5" />
                            <span>Hold</span>
                        </button>
                        <button 
                            onClick={handleCheckout}
                            disabled={cart.length === 0 || isCheckingOut}
                            className="flex-[2] py-4 bg-[#0ABAB5] hover:bg-[#099f9a] disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg shadow-lg shadow-[#0ABAB5]/20 flex items-center justify-center gap-2 transition-all"
                        >
                            {isCheckingOut ? (
                                <span>Processing...</span>
                            ) : (
                                <>
                                    <CreditCard className="w-5 h-5" />
                                    <span>Pay • {formatCurrency(finalTotal)}</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Customer Modal */}
            {showCustomerModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-[400px] shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold">Customer Details</h3>
                            <button onClick={() => setShowCustomerModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input 
                                    type="text" 
                                    className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:border-[#0ABAB5]"
                                    value={customerInfo.fullName}
                                    onChange={(e) => setCustomerInfo({...customerInfo, fullName: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        className="flex-1 p-2 border border-gray-300 rounded-lg outline-none focus:border-[#0ABAB5]"
                                        value={customerInfo.phone}
                                        onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                                        placeholder="Enter phone to search"
                                    />
                                    <button
                                        onClick={() => searchCustomer(customerInfo.phone)}
                                        className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
                                        title="Search Customer"
                                    >
                                        <Search className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email (Optional)</label>
                                <input 
                                    type="email" 
                                    className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:border-[#0ABAB5]"
                                    value={customerInfo.email || ''}
                                    onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth (Optional)</label>
                                <input 
                                    type="date" 
                                    className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:border-[#0ABAB5]"
                                    value={customerInfo.dob ? format(new Date(customerInfo.dob), 'yyyy-MM-dd') : ''}
                                    onChange={(e) => setCustomerInfo({...customerInfo, dob: e.target.value ? new Date(e.target.value).toISOString() : undefined})}
                                />
                            </div>
                            <button 
                                onClick={() => setShowCustomerModal(false)}
                                className="w-full py-3 bg-[#0ABAB5] text-white rounded-lg font-bold hover:bg-[#099f9a]"
                            >
                                Save Customer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            <PaymentModal 
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                onConfirm={processPayment}
                totalAmount={finalTotal}
                customerName={customerInfo.fullName}
                defaultStaffId={defaultStaffId}
                involvedStaffIds={involvedStaffIds}
                enableNFC={moduleConfig?.enableNFC}
            />

            <CustomerWalletModal
                isOpen={showWalletModal}
                onClose={() => setShowWalletModal(false)}
                customerId={customerInfo.id || ''}
                onRedeem={addToCart}
            />
        </div>
    );
}
