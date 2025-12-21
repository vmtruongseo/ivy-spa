'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, Star } from 'lucide-react';

const formSchema = z.object({
    reviewerName: z.string().min(2, 'Vui lòng nhập tên của bạn'),
    rating: z.number().min(1, 'Vui lòng chọn số sao').max(5),
    service: z.string().min(1, 'Vui lòng chọn dịch vụ'),
    content: z.string().min(10, 'Nội dung đánh giá quá ngắn (tối thiểu 10 ký tự)'),
});

interface ReviewSubmissionFormProps {
    isOpen: boolean;
    onClose: () => void;
    services: { id: string; name: string }[];
}

export function ReviewSubmissionForm({ isOpen, onClose, services }: ReviewSubmissionFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            reviewerName: '',
            rating: 5,
            service: '',
            content: '',
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsSubmitting(true);
        try {
            const response = await fetch('/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...values,
                    status: 'pending', // Pending approval
                    date: new Date().toISOString(),
                    source: 'direct',
                }),
            });

            if (response.ok) {
                toast.success('Gửi đánh giá thành công! Đánh giá của bạn sẽ được hiển thị sau khi duyệt.');
                form.reset();
                onClose();
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('Submission error:', errorData);
                toast.error('Có lỗi xảy ra khi gửi đánh giá. Vui lòng thử lại.');
            }
        } catch (error) {
            console.error('Submission error:', error);
            toast.error('Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="font-playfair text-2xl">Đánh giá dịch vụ</DialogTitle>
                    <DialogDescription>
                        Chia sẻ trải nghiệm của bạn để giúp chúng tôi phục vụ tốt hơn.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

                        {/* Rating Field */}
                        <FormField
                            control={form.control}
                            name="rating"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Mức độ hài lòng</FormLabel>
                                    <FormControl>
                                        <div className="flex gap-2">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    className={`text-2xl transition-colors ${star <= field.value ? 'text-yellow-400' : 'text-gray-300'}`}
                                                    onClick={() => field.onChange(star)}
                                                >
                                                    <Star className="w-8 h-8 fill-current" />
                                                </button>
                                            ))}
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Name Field */}
                        <FormField
                            control={form.control}
                            name="reviewerName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Họ và tên</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Nhập tên của bạn" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Service Select */}
                        <FormField
                            control={form.control}
                            name="service"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Dịch vụ đã trải nghiệm</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Chọn dịch vụ" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {services.map((service) => (
                                                <SelectItem key={service.id} value={service.id}>
                                                    {service.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Content Field */}
                        <FormField
                            control={form.control}
                            name="content"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nội dung đánh giá</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Chia sẻ chi tiết về trải nghiệm của bạn..."
                                            className="min-h-[100px]"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex justify-end pt-4 gap-3">
                            <Button type="button" variant="outline" onClick={onClose}>
                                Hủy
                            </Button>
                            <Button type="submit" disabled={isSubmitting} className="bg-ivy-primary text-white hover:bg-ivy-primary/90">
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Đang gửi...
                                    </>
                                ) : (
                                    'Gửi đánh giá'
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
