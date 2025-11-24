'use client';

import React, { useState, useMemo, useEffect } from 'react';
import * as LucideIcons from 'lucide-react';
import { 
    Search, ShoppingCart, Plus, Minus, Trash2, CreditCard, User, Filter, Grid, List, X, 
    CalendarDays, ChevronDown, ChevronUp, ShoppingBag, PauseCircle,
    Sparkles, Activity, Scissors, Palette, Droplets, Heart, LayoutGrid, SprayCan, Flower2, Gem
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import useSWR from 'swr';
import POSBookingList from './POSBookingList';
import POSOrderList from './POSOrderList';
import QuickCheckIn from './QuickCheckIn';
import { useRouter, useSearchParams } from 'next/navigation';

import { getServiceImage, getProductImage } from '@/lib/image-fallback';

// --- Types ---
type ItemType = 'service' | 'product';
type TabType = 'menu' | 'bookings' | 'orders' | 'checkin';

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
}

interface CartItem extends POSItem {
    quantity: number;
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
    fullName: string;
    phone: string;
    email?: string;
    address?: string;
}

// --- Mock Data ---
const MOCK_CATEGORIES: Category[] = [
    { id: 'all', name: 'All Items', type: 'all' },
    { id: 'facial', name: 'Facial Care', type: 'service' },
    { id: 'body', name: 'Body Therapy', type: 'service' },
    { id: 'massage', name: 'Massage', type: 'service' },
    { id: 'nails', name: 'Nails', type: 'service' },
    { id: 'hair', name: 'Hair Care', type: 'service' },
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
            const serviceObj: any = {
                image: item.image,
                categoryId: item.category
            };
            return getServiceImage(serviceObj, item.originalCategory);
        } else {
            const productObj: any = {
                image: item.image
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
    const activeTab = (searchParams.get('tab') as TabType) || 'menu';

    const setActiveTab = (tab: TabType) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('tab', tab);
        router.push(`?${params.toString()}`);
    };

    const { data: fetchedItems, error, isLoading } = useSWR<POSItem[]>('/api/pos/items', fetcher);
    const { data: apiCategoriesData } = useSWR<any>('/api/categories?limit=100', fetcher);
    
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedType, setSelectedType] = useState<'all' | 'service' | 'product'>('all');
    const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({ fullName: 'Walk-in Customer', phone: '0000000000' });
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    // const [activeTab, setActiveTab] = useState<TabType>('menu');
    const [currentBookingId, setCurrentBookingId] = useState<string | null>(null);
    const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
    const [isCategoryExpanded, setIsCategoryExpanded] = useState(false);

    // Derived State
    const items = fetchedItems || [];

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
                if (c.icon) iconMap.set(c.name, c.icon);
            });
        }

        const mergedCats = Array.from(categoryMap.values()).map(cat => ({
            id: cat.id,
            name: cat.name,
            type: cat.types.size > 1 ? 'all' : Array.from(cat.types)[0] as ItemType | 'all',
            icon: iconMap.get(cat.name)
        }));
        
        return [
            { id: 'all', name: 'All Items', type: 'all', icon: 'LayoutGrid' },
            ...mergedCats.sort((a, b) => a.name.localeCompare(b.name))
        ];
    }, [items, apiCategoriesData]);
    
    const filteredItems = useMemo(() => {
        return items.filter(item => {
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
            
            // Match against category name since we're using that as the ID now
            const itemCatName = item.categoryName || item.category;
            const matchesCategory = selectedCategory === 'all' || itemCatName === selectedCategory;
            
            const matchesType = selectedType === 'all' || item.type === selectedType;
            return matchesSearch && matchesCategory && matchesType;
        });
    }, [items, searchQuery, selectedCategory, selectedType]);

    const cartTotal = useMemo(() => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }, [cart]);

    // Handlers
    const addToCart = (item: POSItem) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { ...item, quantity: 1 }];
        });
        toast.success(`Added ${item.name} to cart`);
    };

    const updateQuantity = (itemId: string, delta: number) => {
        setCart(prev => {
            return prev.map(item => {
                if (item.id === itemId) {
                    const newQty = item.quantity + delta;
                    return newQty > 0 ? { ...item, quantity: newQty } : item;
                }
                return item;
            });
        });
    };

    const handleBookingCheckIn = (booking: any) => {
        // 1. Set Customer Info
        setCustomerInfo({
            fullName: booking.customer.name,
            phone: booking.customer.phone,
            email: booking.customer.email,
        });
        
        // 2. Set Booking ID
        setCurrentBookingId(booking.id);

        // 3. Add Service(s) to Cart
        const services = Array.isArray(booking.service) ? booking.service : [booking.service];

        services.forEach((svc: any) => {
            if (!svc) return;
            
            const serviceItem = items.find(i => i.id === svc.id);
            
            if (serviceItem) {
                addToCart(serviceItem);
            } else {
                // Fallback if service not in POS list yet
                addToCart({
                    id: svc.id,
                    name: svc.name,
                    price: svc.price,
                    category: 'service',
                    type: 'service',
                    duration: svc.duration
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
        });

        // 2. Set Order ID & Booking ID
        setCurrentOrderId(order.id);
        if (order.booking) {
            setCurrentBookingId(order.booking.id || order.booking);
        }

        // 3. Populate Cart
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

    const handleCheckout = async () => {
        if (cart.length === 0) {
            toast.error('Cart is empty');
            return;
        }

        setIsCheckingOut(true);
        try {
            let response;
            const orderData = {
                items: cart,
                customerInfo: customerInfo,
                total: cartTotal,
                booking: currentBookingId,
                status: 'completed', // Checkout means completed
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
        } catch (error) {
            console.error('Checkout error:', error);
            toast.error('Failed to process checkout');
        } finally {
            setIsCheckingOut(false);
        }
    };

    const handleHoldOrder = async () => {
        if (cart.length === 0) return;

        setIsCheckingOut(true);
        try {
            let response;
            const orderData = {
                items: cart,
                customerInfo: customerInfo,
                total: cartTotal,
                booking: currentBookingId,
                status: 'pending', // Hold means pending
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
        } catch (error) {
            console.error(error);
            toast.error('Failed to hold order');
        } finally {
            setIsCheckingOut(false);
        }
    };

    const handleQuickCheckIn = (identifier: string, type: 'phone' | 'qr') => {
        // In a real implementation, this would search for a booking
        // For now, we'll simulate finding a booking and switching to the bookings tab
        toast.info(`Searching for ${type === 'phone' ? 'phone' : 'QR code'}: ${identifier}`);
        
        // Simulate API call delay
        setTimeout(() => {
            // Mock success
            toast.success('Customer found! Redirecting to bookings...');
            setActiveTab('bookings');
            // Ideally, we would filter the booking list here
        }, 1000);
    };

    // Format Currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(amount);
    };

    return (
        <div className="flex h-screen bg-[#FFFAFB] text-[#2B2C28] font-sans overflow-hidden">
            {/* --- Left Side: Menu & Catalog --- */}
            <div className="flex-1 flex flex-col border-r border-gray-200 min-w-0">
                {/* Header */}
                <header className="p-4 border-b border-gray-200 bg-white flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1">
                        {/* Tab Switcher */}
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
                                <CalendarDays className="w-4 h-4" />
                                Bookings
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

                        {activeTab === 'menu' && (
                            <div className="flex items-center gap-2 flex-1">
                                <Search className="w-5 h-5 text-gray-400" />
                                <input 
                                    type="text" 
                                    placeholder="Search services or products..." 
                                    className="w-full p-2 outline-none text-lg bg-transparent"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        )}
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
                        </div>
                    )}
                </header>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto bg-gray-50/50">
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
                                    <div className="flex items-center justify-center h-64 text-gray-400">Loading items...</div>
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
                                                        <div className="text-xs text-gray-500 md:hidden mb-1">{item.categoryName}</div>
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
                        <POSBookingList onCheckIn={handleBookingCheckIn} />
                    ) : activeTab === 'orders' ? (
                        /* Orders List View */
                        <POSOrderList onResume={handleResumeOrder} />
                    ) : (
                        /* Check-in View */
                        <QuickCheckIn onCheckIn={handleQuickCheckIn} />
                    )}
                </div>
            </div>

            {/* --- Right Side: Cart & Checkout --- */}
            <div className="w-[400px] bg-white flex flex-col shadow-xl z-10">
                {/* Customer Info */}
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#0ABAB5]/10 flex items-center justify-center text-[#0ABAB5]">
                            <User className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-900">{customerInfo.fullName}</p>
                            <p className="text-xs text-gray-500">{customerInfo.phone}</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setShowCustomerModal(true)}
                        className="text-[#0ABAB5] text-sm font-medium hover:underline"
                    >
                        Change
                    </button>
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
                                        <h4 className="font-medium text-gray-900 line-clamp-1">{item.name}</h4>
                                        <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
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
                            <span>{formatCurrency(cartTotal)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>Tax (0%)</span>
                            <span>{formatCurrency(0)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                            <span>Total</span>
                            <span>{formatCurrency(cartTotal)}</span>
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
                                    <span>Pay • {formatCurrency(cartTotal)}</span>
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
                                <input 
                                    type="text" 
                                    className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:border-[#0ABAB5]"
                                    value={customerInfo.phone}
                                    onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                                />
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
        </div>
    );
}
