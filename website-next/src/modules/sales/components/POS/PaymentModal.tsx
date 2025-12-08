import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import useSWR from 'swr';
import { User, DollarSign, CreditCard, Banknote, ArrowRightLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (paymentData: any) => void;
    totalAmount: number;
    customerName: string;
    defaultStaffId?: string;
    involvedStaffIds?: string[];
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function PaymentModal({ isOpen, onClose, onConfirm, totalAmount, customerName, defaultStaffId, involvedStaffIds = [] }: PaymentModalProps) {
    const [tipAmount, setTipAmount] = useState<number>(0);
    const [couponCode, setCouponCode] = useState('');
    const [discountAmount, setDiscountAmount] = useState(0);
    const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
    const [couponMessage, setCouponMessage] = useState('');

    const handleApplyCoupon = async () => {
        if (!couponCode) return;
        setCouponMessage('Validating...');
        try {
            const res = await fetch('/api/marketing/validate-coupon', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: couponCode, cartTotal: totalAmount }),
            });
            const data = await res.json();
            if (data.isValid) {
                setDiscountAmount(data.discountAmount);
                setAppliedCoupon(data.couponCode);
                setCouponMessage(`Coupon applied: -$${data.discountAmount}`);
            } else {
                setDiscountAmount(0);
                setAppliedCoupon(null);
                setCouponMessage(data.message || 'Invalid coupon');
            }
        } catch (err) {
            setCouponMessage('Error validating coupon');
        }
    };
    const [paymentMethod, setPaymentMethod] = useState<string>('cash');
    const [selectedStaff, setSelectedStaff] = useState<string>('');
    const [tipMethod, setTipMethod] = useState<string>('cash');
    
    const { data: staffData } = useSWR('/api/staff?limit=100', fetcher);
    const staffList = staffData?.docs || (Array.isArray(staffData) ? staffData : []) || [];

    const { data: paymentMethodsData } = useSWR('/api/payment-methods?limit=100', fetcher);
    const paymentMethods = paymentMethodsData?.docs || [];

    useEffect(() => {
        if (isOpen && defaultStaffId) {
            setSelectedStaff(defaultStaffId);
        } else if (isOpen && !defaultStaffId) {
            setSelectedStaff('');
        }
    }, [isOpen, defaultStaffId]);

    const handleTipPreset = (percentage: number) => {
        setTipAmount(Math.round(totalAmount * percentage));
    };

    const handleConfirm = () => {
        let tips = [];

        if (tipAmount > 0) {
            if (selectedStaff === 'share_team') {
                // Split among involved staff
                const count = involvedStaffIds.length;
                if (count > 0) {
                    const splitAmount = Number((tipAmount / count).toFixed(2));
                    tips = involvedStaffIds.map(id => ({ staff: id, amount: splitAmount, method: tipMethod }));
                }
            } else if (selectedStaff === 'share_all') {
                // Split among all staff (active)
                const count = staffList.length;
                if (count > 0) {
                    const splitAmount = Number((tipAmount / count).toFixed(2));
                    tips = staffList.map((s: any) => ({ staff: s.id, amount: splitAmount, method: tipMethod }));
                }
            } else if (selectedStaff) {
                // Single staff
                tips = [{ staff: selectedStaff, amount: tipAmount, method: tipMethod }];
            }
        }

        // Resolve Payment Method ID
        const selectedMethodObj = paymentMethods.find((pm: any) => pm.code === paymentMethod);
        const methodId = selectedMethodObj ? selectedMethodObj.id : paymentMethod;

        if (!selectedMethodObj) {
            console.warn(`Payment method '${paymentMethod}' not found in database. Sending code instead.`);
        }

        onConfirm({
            paymentMethod: methodId,
            tips,
            totalTip: tipAmount,
            tipMethod, // Pass global tip method too if needed
            finalTotal: totalAmount - discountAmount + tipAmount,
            couponCode: appliedCoupon,
            discount: discountAmount
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] bg-white">
                <DialogHeader>
                    <DialogTitle className="text-xl font-playfair">Payment - {customerName}</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6 py-4">
                    {/* Total Display */}
                    <div className="space-y-2 p-4 bg-gray-50 rounded-xl">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Subtotal</span>
                            <span className="font-montserrat">${totalAmount.toFixed(2)}</span>
                        </div>
                        {discountAmount > 0 && (
                            <div className="flex justify-between items-center text-sm text-green-600">
                                <span>Discount ({appliedCoupon})</span>
                                <span className="font-montserrat">-${discountAmount.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center text-lg font-medium pt-2 border-t border-gray-200">
                            <span className="text-gray-900">Total</span>
                            <span className="font-montserrat">${(totalAmount - discountAmount).toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Coupon Section */}
                    <div className="space-y-2">
                        <div className="flex gap-2 items-end">
                            <div className="grid w-full items-center gap-1.5">
                                <Label htmlFor="coupon">Coupon Code</Label>
                                <Input 
                                    type="text" 
                                    id="coupon" 
                                    placeholder="Enter code" 
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value)}
                                />
                            </div>
                            <Button type="button" onClick={handleApplyCoupon} variant="secondary">Apply</Button>
                        </div>
                        {couponMessage && <p className="text-sm text-gray-500">{couponMessage}</p>}
                    </div>

                    {/* Tip Section */}
                    <div className="space-y-3">
                        <Label className="text-base font-semibold flex items-center gap-2 text-gray-900">
                            <DollarSign className="w-4 h-4 text-[#0ABAB5]" />
                            Add Tip
                        </Label>
                        
                        <div className="flex gap-2">
                            {[0.10, 0.15, 0.20].map((pct) => (
                                <Button 
                                    key={pct} 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleTipPreset(pct)}
                                    className={cn(
                                        "flex-1 border-gray-200 hover:border-[#0ABAB5] hover:text-[#0ABAB5]",
                                        tipAmount === Math.round(totalAmount * pct) && "bg-[#0ABAB5]/10 border-[#0ABAB5] text-[#0ABAB5]"
                                    )}
                                >
                                    {pct * 100}%
                                </Button>
                            ))}
                            <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setTipAmount(0)}
                                className={cn(
                                    "flex-1 border-gray-200 hover:border-gray-300",
                                    tipAmount === 0 && "bg-gray-100 text-gray-900"
                                )}
                            >
                                None
                            </Button>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                                <Input 
                                    type="number" 
                                    value={tipAmount || ''} 
                                    onChange={(e) => setTipAmount(Number(e.target.value))}
                                    className="pl-8"
                                    placeholder="Custom amount"
                                />
                            </div>
                        </div>

                        {tipAmount > 0 && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                <Label className="text-xs text-gray-500">Assign Tip To</Label>
                                <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                                    <SelectTrigger className="bg-white">
                                        <SelectValue placeholder="Select Staff" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="share_team" className="font-medium text-[#0ABAB5]">Share Team (Involved)</SelectItem>
                                        <SelectItem value="share_all" className="font-medium text-[#0ABAB5]">Share All Staff</SelectItem>
                                        <div className="h-px bg-gray-100 my-1" />
                                        {staffList.map((staff: any) => (
                                            <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Label className="text-xs text-gray-500 mt-2 block">Tip Payment Method</Label>
                                <div className="flex gap-2">
                                    <Button
                                        variant={tipMethod === 'cash' ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setTipMethod('cash')}
                                        className={cn("flex-1 h-8 text-xs", tipMethod === 'cash' && "bg-[#0ABAB5] hover:bg-[#099995] text-white")}
                                    >
                                        Cash (Staff keeps)
                                    </Button>
                                    <Button
                                        variant={tipMethod === 'digital' ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setTipMethod('digital')}
                                        className={cn("flex-1 h-8 text-xs", tipMethod === 'digital' && "bg-[#0ABAB5] hover:bg-[#099995] text-white")}
                                    >
                                        Digital (Spa holds)
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Payment Method */}
                    <div className="space-y-3">
                        <Label className="text-base font-semibold text-gray-900">Payment Method</Label>
                        <div className="grid grid-cols-3 gap-2">
                            <Button 
                                variant={paymentMethod === 'cash' ? 'default' : 'outline'}
                                onClick={() => setPaymentMethod('cash')}
                                className={cn(
                                    "h-auto py-3 flex flex-col gap-1",
                                    paymentMethod === 'cash' ? "bg-[#0ABAB5] hover:bg-[#099995] text-white border-transparent" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                                )}
                            >
                                <Banknote className="w-5 h-5" /> 
                                <span className="text-xs">Cash</span>
                            </Button>
                            <Button 
                                variant={paymentMethod === 'credit_card' ? 'default' : 'outline'}
                                onClick={() => setPaymentMethod('credit_card')}
                                className={cn(
                                    "h-auto py-3 flex flex-col gap-1",
                                    paymentMethod === 'credit_card' ? "bg-[#0ABAB5] hover:bg-[#099995] text-white border-transparent" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                                )}
                            >
                                <CreditCard className="w-5 h-5" /> 
                                <span className="text-xs">Card</span>
                            </Button>
                            <Button 
                                variant={paymentMethod === 'bank_transfer' ? 'default' : 'outline'}
                                onClick={() => setPaymentMethod('bank_transfer')}
                                className={cn(
                                    "h-auto py-3 flex flex-col gap-1",
                                    paymentMethod === 'bank_transfer' ? "bg-[#0ABAB5] hover:bg-[#099995] text-white border-transparent" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                                )}
                            >
                                <ArrowRightLeft className="w-5 h-5" /> 
                                <span className="text-xs">Transfer</span>
                            </Button>
                        </div>
                    </div>

                    {/* Final Total */}
                    <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                        <span className="text-lg font-medium text-gray-900">Total to Pay</span>
                        <span className="text-2xl font-bold text-[#0ABAB5] font-montserrat">${(totalAmount + tipAmount).toFixed(2)}</span>
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    <Button variant="outline" onClick={onClose} className="border-gray-200">Cancel</Button>
                    <Button onClick={handleConfirm} className="bg-[#0ABAB5] hover:bg-[#099995] text-white w-full sm:w-auto font-medium">
                        Confirm Payment
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
