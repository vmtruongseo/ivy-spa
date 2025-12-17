import React from 'react';
import { Container } from '@/components/ui/container';
import { StaffCard, StaffMember } from '@/components/team/StaffCard';
import { getPayloadClient } from '@/lib/payload';
import { Staff, Media } from '@/payload-types';

type TeamBlockProps = {
  title?: string;
  subtitle?: string;
  description?: string;
  manualMembers?: StaffMember[];
};

export const TeamBlock = async (props: TeamBlockProps) => {
  const { title, subtitle, description, manualMembers } = props;

  let members: StaffMember[] = [];

  if (manualMembers && manualMembers.length > 0) {
    members = manualMembers;
  } else {
    const payload = await getPayloadClient();
    const { docs: staffDocs } = await payload.find({
      collection: 'staff',
      limit: 100,
      sort: 'order', // Assuming there is an order field, otherwise remove or change
    });

    members = staffDocs.map((staff: Staff) => {
      let avatar = '/images/placeholder-staff.jpg';
      if (staff.image && typeof staff.image === 'object' && (staff.image as Media).url) {
        avatar = (staff.image as Media).url!;
      }

      return {
        id: staff.id,
        name: staff.name,
        title: staff.title || 'Staff Member',
        avatar: avatar,
        experience: staff.experience || 'Experienced Professional',
        specialties: staff.certifications?.map((c) => c.certification || '').filter(Boolean) || [],
        workingSchedule: (staff as any).workingSchedule || '',
      };
    });
  }

  if (members.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-gray-50">
      <Container>
        <div className="text-center mb-16">
          {title && (
            <h2 className="text-4xl md:text-5xl font-playfair font-bold text-gray-900 mb-6">
              {title}
            </h2>
          )}
          {subtitle && (
             <p className="text-xl text-[#0ABAB5] font-medium mb-4">{subtitle}</p>
          )}
          {description && (
            <p className="text-gray-600 max-w-3xl mx-auto text-lg">
              {description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {members.map((member) => (
            <StaffCard key={member.id} staff={member} />
          ))}
        </div>
      </Container>
    </section>
  );
};
