import React from 'react';
import { Trophy, CheckCircle, Flame, Star, Award, ShieldCheck, Handshake, Headphones, Leaf, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/features/language/LanguageContext';

type AwardsBlockProps = {
    title?: string;
    description?: string;
};

// Mapped from awards-showcase-simple.html
const stats = [
    { icon: Trophy, number: '10+', label: 'Years Experience' },
    { icon: CheckCircle, number: '3', label: 'Locations' },
    { icon: Flame, number: '20K+', label: 'Happy Customers' },
    { icon: Star, number: '4.9/5', label: 'Average Rating' },
];

const certifications = [
    { icon: Award, title: 'Licensed Professional', desc: 'Certified beauty specialists' },
    { icon: ShieldCheck, title: 'Health & Safety', desc: 'Strict sanitation protocols' },
    { icon: Handshake, title: 'K-Beauty Partner', desc: 'Korean technology certified' },
    { icon: Headphones, title: 'Excellence Service', desc: '98% customer satisfaction' },
    { icon: Leaf, title: 'Eco-Friendly', desc: 'Green business practices' },
    { icon: UserCheck, title: 'Quality Assured', desc: 'ISO standard compliant' },
];

export const AwardsBlock: React.FC<AwardsBlockProps> = ({ title, description }) => {
    // We can add useLanguage later for translation if needed, currently keeping static English matching HTML
    // or use simple ternary if language prop is available in context (it is)

    return (
        <section className="py-20 bg-spa-body dark:bg-[#1a1d1d]">
            <div className="container mx-auto px-6 max-w-[1280px]">
                {/* Header */}
                <div className="text-center mb-16">
                    <span className="inline-block px-4 py-1.5 bg-[#0ABAB5]/10 rounded-full font-montserrat text-sm font-semibold text-[#0ABAB5] uppercase tracking-widest mb-4">
                        Thành Tựu & Chứng Nhận
                    </span>
                    <h2 className="font-playfair text-3xl md:text-[40px] font-bold text-spa-ink dark:text-[#e8e6e3] mb-4">
                        {title || <>Được Tin Tưởng <span className="text-[#0ABAB5]">& Chứng Nhận</span></>}
                    </h2>
                    <p className="font-futura text-base text-[#2B2C28]/70 dark:text-[#e8e6e3]/70 max-w-[700px] mx-auto leading-relaxed">
                        {(typeof description === 'string' ? description : '') || 'IVY tự hào phục vụ cộng đồng Greater Toronto Area với tiêu chuẩn chất lượng cao và cam kết mang đến trải nghiệm làm đẹp tốt nhất.'}
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 mb-20">
                    {stats.map((stat, idx) => (
                        <div key={idx} className="bg-white dark:bg-[#262929] rounded-[20px] p-6 md:p-10 text-center shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:-translate-y-2 hover:shadow-[0_12px_32px_rgba(10,186,181,0.15)] transition-all duration-300">
                            <div className="w-16 h-16 mx-auto mb-5 bg-gradient-to-br from-[#0ABAB5]/10 to-[#BF9850]/10 rounded-full flex items-center justify-center">
                                <stat.icon size={32} className="text-[#0ABAB5]" />
                            </div>
                            <div className="font-playfair text-4xl md:text-[48px] font-bold text-spa-ink dark:text-[#e8e6e3] mb-3 leading-none">
                                {stat.number}
                            </div>
                            <div className="font-montserrat text-sm font-semibold text-[#2B2C28]/70 dark:text-[#e8e6e3]/70 uppercase tracking-wider">
                                {stat.label}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Certifications Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {certifications.map((cert, idx) => (
                        <div key={idx} className="bg-white dark:bg-[#262929] rounded-2xl p-8 border-2 border-[#0ABAB5]/10 hover:border-[#0ABAB5] hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(10,186,181,0.15)] transition-all duration-300 text-center">
                            <div className="w-14 h-14 mx-auto mb-4 bg-[#0ABAB5]/10 rounded-full flex items-center justify-center">
                                <cert.icon size={28} className="text-[#0ABAB5]" />
                            </div>
                            <h3 className="font-montserrat text-base font-semibold text-spa-ink dark:text-[#e8e6e3] mb-2">
                                {cert.title}
                            </h3>
                            <p className="font-futura text-sm text-[#2B2C28]/70 dark:text-[#e8e6e3]/70 m-0">
                                {cert.desc}
                            </p>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
};
