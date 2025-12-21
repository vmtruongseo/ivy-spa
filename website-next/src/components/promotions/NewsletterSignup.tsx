'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';

export const NewsletterSignup = () => {
    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        // Simulate API call
        toast.success('Đăng ký thành công! Cảm ơn bạn đã quan tâm đến IVY Spa.');
    };

    return (
        <section className="py-16 bg-primary/5">
            <div className="container mx-auto px-6">
                <div className="max-w-4xl mx-auto bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-primary/10 flex flex-col md:flex-row items-center gap-8 md:gap-12 relative overflow-hidden">
                    {/* Decorative bg */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                    <div className="flex-1 text-center md:text-left z-10">
                        <h2 className="font-playfair text-2xl md:text-3xl font-bold mb-4">Đăng Ký Nhận Tin</h2>
                        <p className="text-gray-600 mb-6">
                            Nhận voucher giảm giá 10% cho lần đầu tiên sử dụng dịch vụ và cập nhật các chương trình khuyến mãi mới nhất.
                        </p>
                        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <Input
                                    type="email"
                                    placeholder="Nhập email của bạn"
                                    className="pl-10 h-12 rounded-full border-gray-200 focus:border-primary focus:ring-primary"
                                    required
                                />
                            </div>
                            <Button type="submit" size="lg" className="rounded-full bg-ivy-primary text-white hover:bg-ivy-primary/90">
                                Đăng Ký Ngay
                            </Button>
                        </form>
                    </div>

                    <div className="w-full md:w-1/3 flex justify-center z-10">
                        <div className="w-32 h-32 md:w-40 md:h-40 bg-ivy-primary/10 rounded-full flex items-center justify-center relative">
                            <div className="text-center">
                                <span className="block font-playfair text-3xl font-bold text-ivy-primary">-10%</span>
                                <span className="text-xs font-semibold text-ivy-primary uppercase mt-1">Voucher</span>
                            </div>
                            <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-sm">
                                <span className="text-xs font-bold text-white">★</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
