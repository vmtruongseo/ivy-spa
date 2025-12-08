"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Loader2, Gift, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from "next-auth/react";

interface RedemptionFormProps {
  onBack: () => void;
  onSelectPackage: (packageId: string, packageName: string) => void;
}

export function RedemptionForm({ onBack, onSelectPackage }: RedemptionFormProps) {
  const { data: session } = useSession();
  const [step, setStep] = useState<'phone' | 'otp' | 'wallet'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [wallet, setWallet] = useState<any[]>([]);

  useEffect(() => {
    if (session?.user) {
        fetchWallet();
    }
  }, [session]);

  const fetchWallet = async (credentials?: { phone: string, otp: string }) => {
    setLoading(true);
    try {
        const res = await fetch('/api/customer/wallet', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials || {})
        });
        
        const data = await res.json();
        
        if (!res.ok) {
            if (credentials) toast.error(data.error || 'Lỗi xác thực');
            setLoading(false);
            return;
        }
        
        setWallet(data.wallet);
        setStep('wallet');
    } catch (e) {
        toast.error('Lỗi kết nối');
    } finally {
        setLoading(false);
    }
  };

  const handleSendOTP = async () => {
    if (!phone || phone.length < 10) {
      toast.error('Vui lòng nhập số điện thoại hợp lệ');
      return;
    }
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
      toast.success('Mã OTP đã được gửi đến số điện thoại của bạn (Mock: 1234)');
    }, 1000);
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length < 4) {
      toast.error('Vui lòng nhập mã OTP hợp lệ');
      return;
    }
    await fetchWallet({ phone, otp });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </button>
        <h3 className="text-xl font-playfair font-bold text-gray-900">
          Sử Dụng Gói Liệu Trình
        </h3>
      </div>

      {step === 'phone' && (
        <div className="space-y-4">
          <p className="text-gray-600 text-sm">
            Nhập số điện thoại để tìm gói liệu trình của bạn.
          </p>
          <Input
            placeholder="Số điện thoại"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="bg-gray-50"
          />
          <Button 
            onClick={handleSendOTP} 
            className="w-full bg-ivy-primary hover:bg-ivy-primary/90 text-white"
            disabled={loading}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Tiếp Tục
          </Button>
        </div>
      )}

      {step === 'otp' && (
        <div className="space-y-4">
          <p className="text-gray-600 text-sm">
            Nhập mã OTP được gửi đến {phone}.
          </p>
          <Input
            placeholder="Mã OTP (ví dụ: 1234)"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="bg-gray-50 text-center tracking-widest text-lg"
            maxLength={6}
          />
          <Button 
            onClick={handleVerifyOTP} 
            className="w-full bg-ivy-primary hover:bg-ivy-primary/90 text-white"
            disabled={loading}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Xác Thực
          </Button>
          <button 
            onClick={() => setStep('phone')}
            className="w-full text-sm text-gray-500 hover:text-ivy-primary mt-2"
          >
            Gửi lại mã?
          </button>
        </div>
      )}

      {step === 'wallet' && (
        <div className="space-y-4">
          <p className="text-gray-600 text-sm mb-2">
            Chọn gói liệu trình bạn muốn sử dụng:
          </p>
          
          {wallet.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <Gift className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">Bạn chưa có gói liệu trình nào.</p>
            </div>
          ) : (
            <div className="space-y-3">
                {wallet.map((pkg) => (
                    <div 
                        key={pkg.id}
                        onClick={() => onSelectPackage(pkg.id, pkg.name)}
                        className="p-4 border border-gray-200 rounded-xl hover:border-ivy-primary hover:bg-ivy-primary/5 cursor-pointer transition-all group"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-gray-900 group-hover:text-ivy-primary transition-colors">
                                {pkg.name}
                            </h4>
                            <CheckCircle className="w-5 h-5 text-gray-300 group-hover:text-ivy-primary" />
                        </div>
                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                            <div 
                                className="bg-ivy-primary h-full rounded-full" 
                                style={{ width: `${(pkg.remaining / pkg.total) * 100}%` }}
                            />
                        </div>
                        <div className="flex justify-between mt-2 text-xs text-gray-500">
                            <span>Còn lại: {pkg.remaining} buổi</span>
                            <span>Tổng: {pkg.total} buổi</span>
                        </div>
                    </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
