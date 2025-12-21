"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/features/cart/CartContext';
import { ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';

interface PackageAddToCartButtonProps {
    pkg: {
        id: string;
        name: string;
        price: number;
        image?: string | null;
        includedItems?: any[];
    };
}

export function PackageAddToCartButton({ pkg }: PackageAddToCartButtonProps) {
    const { addItem, openCart } = useCart();

    const handleAddToCart = () => {
        addItem({
            id: pkg.id,
            name: pkg.name,
            price: pkg.price,
            type: 'package',
            image: pkg.image || '',
            quantity: 1,
            // maxQuantity: 5 // CartItem interface doesn't have maxQuantity, removing it to be safe
        });
        toast.success(`Đã thêm gói ${pkg.name} vào giỏ hàng`);
        openCart();
    };

    return (
        <Button
            onClick={handleAddToCart}
            className="w-full md:w-auto bg-ivy-primary hover:bg-ivy-primary/90 text-white min-w-[200px] h-12 text-lg rounded-full shadow-lg hover:shadow-xl transition-all"
        >
            <ShoppingBag className="w-5 h-5 mr-2" />
            Buy Package Now
        </Button>
    );
}
