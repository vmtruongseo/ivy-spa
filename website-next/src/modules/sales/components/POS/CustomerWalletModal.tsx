import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Package, Calendar, Clock } from 'lucide-react';
import useSWR from 'swr';
import { format } from 'date-fns';

interface CustomerWalletModalProps {
    isOpen: boolean;
    onClose: () => void;
    customerId: string;
    onRedeem: (item: any) => void;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function CustomerWalletModal({ isOpen, onClose, customerId, onRedeem }: CustomerWalletModalProps) {
    const { data, isLoading } = useSWR(
        isOpen && customerId ? `/api/treatment-courses?where[customer][equals]=${customerId}&depth=2` : null,
        fetcher
    );

    const wallets = data?.docs || [];

    const handleRedeem = (wallet: any, item: any) => {
        onRedeem({
            id: item.item.id,
            name: item.item.name,
            price: 0,
            type: 'service',
            isRedemption: true,
            sourcePackageId: wallet.id,
            category: 'redemption',
            image: item.item.image?.url,
            maxQuantity: item.remaining
        });
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Package className="w-5 h-5 text-[#0ABAB5]" />
                        Customer Wallet
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-hidden">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-40">
                            <Loader2 className="w-8 h-8 animate-spin text-[#0ABAB5]" />
                        </div>
                    ) : wallets.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 text-gray-500">
                            <Package className="w-12 h-12 mb-2 opacity-20" />
                            <p>No active packages found</p>
                        </div>
                    ) : (
                        <ScrollArea className="h-full pr-4">
                            <div className="space-y-4">
                                {wallets.map((wallet: any) => (
                                    <div key={wallet.id} className="border rounded-lg p-4 bg-white shadow-sm">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="font-medium text-lg text-gray-900">
                                                    {wallet.package?.name || 'Custom Package'}
                                                </h3>
                                                <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-4 h-4" />
                                                        Expires: {wallet.expiryDate ? format(new Date(wallet.expiryDate), 'dd/MM/yyyy') : 'Never'}
                                                    </span>
                                                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                                                        wallet.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                                    }`}>
                                                        {wallet.status}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {wallet.items?.map((item: any, idx: number) => (
                                                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-md border border-gray-100">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded bg-white flex items-center justify-center border border-gray-200">
                                                            <Clock className="w-5 h-5 text-gray-400" />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-sm text-gray-900">{item.item?.name}</p>
                                                            <p className="text-xs text-gray-500">
                                                                Remaining: <span className="font-bold text-[#0ABAB5]">{item.remaining}</span> / {item.total}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <Button 
                                                        size="sm" 
                                                        variant="outline"
                                                        className="text-[#0ABAB5] border-[#0ABAB5] hover:bg-[#0ABAB5]/10"
                                                        disabled={item.remaining <= 0 || wallet.status !== 'active'}
                                                        onClick={() => handleRedeem(wallet, item)}
                                                    >
                                                        Redeem
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
