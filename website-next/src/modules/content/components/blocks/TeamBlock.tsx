import React from 'react';
import Image from 'next/image';
import { Container } from '@/components/ui/container';
import { getPayloadClient } from '@/lib/payload';
import { Staff, Media } from '@/payload-types';
import { Calendar, Award, GraduationCap, BadgeCheck, Quote } from 'lucide-react';

type TeamBlockProps = {
  title?: string;
  subtitle?: string;
  description?: string;
  enableFounderSpotlight?: boolean;
  enableDirectorGrid?: boolean;
};

type StaffMember = {
  id: string;
  name: string;
  title: string;
  avatar: string;
  bio?: string;
  experience?: string;
  education?: string;
  certifications?: string[];
  quote?: string;
  displayOrder?: number;
  role?: string;
};

export const TeamBlock = async (props: TeamBlockProps) => {
  const {
    title = 'Đội Ngũ Chuyên Gia',
    subtitle,
    description = 'Đội ngũ lãnh đạo và chuyên viên giàu kinh nghiệm, được đào tạo bài bản với tiêu chuẩn quốc tế và công nghệ làm đẹp tiên tiến.',
    enableFounderSpotlight = true,
    enableDirectorGrid = true
  } = props;

  const payload = await getPayloadClient();
  const { docs: staffDocs } = await payload.find({
    collection: 'staff',
    limit: 100,
    sort: 'displayOrder',
  });

  const members: StaffMember[] = staffDocs.map((staff: Staff) => {
    let avatar = '/images/placeholder-staff.jpg';
    if (staff.image && typeof staff.image === 'object' && (staff.image as Media).url) {
      avatar = (staff.image as Media).url!;
    }

    // Handle bio - can be string or RichText object
    let bioText = '';
    if (staff.bio) {
      if (typeof staff.bio === 'string') {
        bioText = staff.bio;
      } else if (typeof staff.bio === 'object' && (staff.bio as any).root?.children) {
        // Extract text from RichText
        bioText = (staff.bio as any).root.children
          .map((child: any) => child.children?.map((c: any) => c.text).join('') || '')
          .join(' ');
      }
    }

    return {
      id: staff.id,
      name: staff.name,
      title: staff.title || 'Staff Member',
      avatar: avatar,
      bio: bioText,
      experience: staff.experience || '',
      education: (staff as any).education || '',
      certifications: staff.certifications?.map((c) => c.certification || '').filter(Boolean) || [],
      quote: (staff as any).quote || '',
      displayOrder: (staff as any).displayOrder || 99,
      role: staff.title || 'Staff',
    };
  });

  if (members.length === 0) {
    return null;
  }

  // Separate into groups
  const founder = members.find(m => m.displayOrder === 1);
  const directors = members.filter(m => m.displayOrder === 2 || m.displayOrder === 3).sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99));
  const team = members.filter(m => (m.displayOrder || 99) > 3);

  return (
    <section className="py-20 md:py-24 bg-gradient-to-b from-white to-[rgba(10,186,181,0.02)] dark:from-[#2B2C28] dark:to-[rgba(10,186,181,0.05)]">
      <Container className="max-w-[1400px]">
        {/* Section Header */}
        <div className="text-center max-w-[800px] mx-auto mb-16">
          <span className="inline-block font-montserrat text-sm font-semibold uppercase tracking-wider text-ivy-primary mb-4">
            {title}
          </span>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-white leading-tight mb-6">
            Bàn Tay <span className="text-[#BF9850]">Vàng</span> Của IVY
          </h2>
          {description && (
            <p className="font-futura text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Founder Spotlight */}
        {enableFounderSpotlight && founder && (
          <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-12 mb-20 p-8 md:p-12 bg-white dark:bg-[rgba(255,250,251,0.05)] rounded-3xl shadow-lg">
            {/* Founder Image */}
            <div className="relative rounded-2xl overflow-hidden">
              <Image
                src={founder.avatar}
                alt={founder.name}
                width={400}
                height={500}
                className="w-full h-[400px] lg:h-[500px] object-cover"
              />
              <div className="flex items-center justify-center gap-2 py-3 px-5 bg-[rgba(191,152,80,0.95)] font-montserrat text-sm font-bold text-white uppercase tracking-wide">
                <Award size={18} />
                Người Sáng Lập
              </div>
            </div>

            {/* Founder Info */}
            <div className="flex flex-col justify-center">
              <h3 className="font-playfair text-3xl md:text-4xl font-bold text-ivy-ink dark:text-white mb-2">
                {founder.name}
              </h3>
              <p className="font-montserrat text-lg font-semibold text-ivy-primary mb-6">
                {founder.title}
              </p>

              {/* Credentials */}
              <div className="flex flex-col gap-3 mb-6">
                {founder.experience && (
                  <div className="flex items-center gap-3 font-montserrat text-sm text-gray-600 dark:text-gray-400">
                    <Award size={20} className="text-ivy-primary" />
                    <span>{founder.experience} kinh nghiệm</span>
                  </div>
                )}
                {founder.education && (
                  <div className="flex items-center gap-3 font-montserrat text-sm text-gray-600 dark:text-gray-400">
                    <GraduationCap size={20} className="text-ivy-primary" />
                    <span>{founder.education}</span>
                  </div>
                )}
                {founder.certifications?.slice(0, 3).map((cert, i) => (
                  <div key={i} className="flex items-center gap-3 font-montserrat text-sm text-gray-600 dark:text-gray-400">
                    <BadgeCheck size={20} className="text-ivy-primary" />
                    <span>{cert}</span>
                  </div>
                ))}
              </div>

              {founder.bio && (
                <p className="font-futura text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
                  {founder.bio}
                </p>
              )}

              {founder.quote && (
                <div className="relative p-5 bg-[rgba(10,186,181,0.05)] border-l-4 border-ivy-primary rounded-lg">
                  <Quote size={32} className="absolute top-3 left-3 text-ivy-primary opacity-30" />
                  <p className="font-playfair text-base italic text-ivy-ink dark:text-white pl-10">
                    {founder.quote}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Directors Grid */}
        {enableDirectorGrid && directors.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
            {directors.map((director) => (
              <div
                key={director.id}
                className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-0 md:gap-8 bg-white dark:bg-[rgba(255,250,251,0.05)] rounded-xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                {/* Director Image */}
                <div className="flex flex-col">
                  <div className="relative h-[300px] md:h-[380px] overflow-hidden">
                    <Image
                      src={director.avatar}
                      alt={director.name}
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-2 py-3 px-5 bg-[rgba(191,152,80,0.95)] font-montserrat text-sm font-bold text-white uppercase tracking-wide">
                    <Award size={18} />
                    Giám Đốc
                  </div>
                </div>

                {/* Director Info */}
                <div className="p-6 md:py-6 md:pr-6 md:pl-0 flex flex-col justify-center">
                  <h3 className="font-playfair text-2xl md:text-3xl font-bold text-ivy-ink dark:text-white mb-2">
                    {director.name}
                  </h3>
                  <p className="font-montserrat text-sm font-semibold text-[#BF9850] uppercase tracking-wide mb-4">
                    {director.title}
                  </p>
                  {director.bio && (
                    <p className="font-futura text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4 line-clamp-4">
                      {director.bio}
                    </p>
                  )}
                  <div className="flex flex-col gap-2">
                    {director.experience && (
                      <div className="flex items-center gap-2 font-montserrat text-sm text-gray-600 dark:text-gray-400">
                        <Award size={18} className="text-ivy-primary" />
                        <span>{director.experience} kinh nghiệm</span>
                      </div>
                    )}
                    {director.certifications?.[0] && (
                      <div className="flex items-center gap-2 font-montserrat text-sm text-gray-600 dark:text-gray-400">
                        <BadgeCheck size={18} className="text-ivy-primary" />
                        <span>{director.certifications[0]}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Team Grid */}
        {team.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-12">
            {team.map((member) => (
              <div
                key={member.id}
                className="bg-white dark:bg-[rgba(255,250,251,0.05)] rounded-xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative aspect-square overflow-hidden">
                  <Image
                    src={member.avatar}
                    alt={member.name}
                    fill
                    className="object-cover hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <h4 className="font-montserrat text-lg font-semibold text-ivy-ink dark:text-white mb-1">
                    {member.name}
                  </h4>
                  <p className="font-montserrat text-sm font-medium text-ivy-primary mb-3">
                    {member.title}
                  </p>
                  {member.experience && (
                    <div className="flex items-center gap-2 font-montserrat text-sm text-gray-500 dark:text-gray-400">
                      <Award size={16} className="text-[#BF9850]" />
                      <span>{member.experience}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Team CTA */}
        <div className="text-center p-10 bg-white dark:bg-[rgba(255,250,251,0.05)] rounded-2xl shadow-md">
          <p className="font-playfair text-xl md:text-2xl font-semibold text-ivy-ink dark:text-white mb-6">
            Đặt lịch để được tư vấn trực tiếp từ chuyên viên
          </p>
          <button className="inline-flex items-center gap-3 px-8 py-4 bg-ivy-primary hover:bg-ivy-primary-hover text-ivy-ink font-montserrat font-semibold rounded-lg hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <Calendar size={20} />
            Đặt Lịch Tư Vấn
          </button>
        </div>
      </Container>
    </section>
  );
};
