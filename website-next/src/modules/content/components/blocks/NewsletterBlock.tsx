'use client';

import React, { useState } from 'react';
import { Container } from '@/components/ui/container';
import { Mail, CheckCircle, Send, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

type NewsletterBlockProps = {
  heading?: string;
  subheading?: string;
  benefits?: { text: string }[];
  buttonText?: string;
};

export const NewsletterBlock: React.FC<NewsletterBlockProps> = ({
  heading,
  subheading,
  benefits,
  buttonText,
}) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    toast.success('Đăng ký thành công! Cảm ơn bạn đã quan tâm.');
    setEmail('');
    setIsLoading(false);
  };

  return (
    <section className="py-16 bg-accent/10">
      <Container>
        <div className="max-w-4xl mx-auto bg-background rounded-2xl shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-5">
            
            {/* Icon/Image Side */}
            <div className="md:col-span-2 bg-primary/5 flex items-center justify-center p-8 md:p-12">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Mail className="w-12 h-12" />
              </div>
            </div>

            {/* Content Side */}
            <div className="md:col-span-3 p-8 md:p-12">
              <h2 className="font-playfair text-2xl md:text-3xl font-bold mb-4">
                {heading || 'Đăng Ký Nhận Ưu Đãi Mới'}
              </h2>
              
              <p className="text-muted-foreground mb-6">
                {subheading || 'Đăng ký email để nhận thông báo sớm nhất về các chương trình khuyến mãi, ưu đãi đặc biệt và mẹo làm đẹp từ IVY Beauty Spa.'}
              </p>

              {benefits && benefits.length > 0 && (
                <div className="space-y-2 mb-8">
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm font-medium">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      <span>{benefit.text}</span>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="Nhập địa chỉ email của bạn"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="flex-1"
                  />
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? 'Đang gửi...' : (buttonText || 'Đăng Ký')}
                    {!isLoading && <Send className="w-4 h-4 ml-2" />}
                  </Button>
                </div>
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Lock className="w-3 h-3" />
                  <span>Chúng tôi cam kết bảo mật thông tin. Bạn có thể hủy đăng ký bất kỳ lúc nào.</span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};
