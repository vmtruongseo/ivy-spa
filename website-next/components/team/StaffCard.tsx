import Image from 'next/image';

export interface StaffMember {
  id: string;
  name: string;
  title: string;
  avatar: string;
  experience: string;
  specialties: string[];
  workingSchedule?: string;
}

interface StaffCardProps {
  staff: StaffMember;
  lang?: 'vi' | 'en';
}

export function StaffCard({ staff, lang = 'vi' }: StaffCardProps) {
  // Fix relative paths from DB that might be missing leading slash
  let avatarSrc = staff.avatar;
  if (avatarSrc && !avatarSrc.startsWith('http') && !avatarSrc.startsWith('/')) {
    avatarSrc = `/${avatarSrc}`;
  }
  
  // Fix incorrect path pointing to assets/images/mock for JPGs (which are in images/mock)
  if (avatarSrc && avatarSrc.includes('/assets/images/mock/') && avatarSrc.endsWith('.jpg')) {
    avatarSrc = avatarSrc.replace('/assets/images/mock/', '/images/mock/');
  }

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 flex flex-col h-full">
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        <Image
          src={avatarSrc}
          alt={staff.name}
          fill
          className="object-cover hover:scale-105 transition-transform duration-500"
        />
      </div>
      
      <div className="p-6 flex flex-col flex-grow">
        <div className="mb-4">
          <h3 className="font-playfair font-bold text-xl text-gray-900 mb-1">
            {staff.name}
          </h3>
          <p className="text-ivy-primary font-medium text-sm uppercase tracking-wider">
            {staff.title}
          </p>
        </div>

        <div className="space-y-4 flex-grow">
          {staff.workingSchedule && (
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">
                {lang === 'vi' ? 'Lịch làm việc' : 'Schedule'}
              </h4>
              <p className="text-gray-700 text-sm font-medium">{staff.workingSchedule}</p>
            </div>
          )}

          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">
              {lang === 'vi' ? 'Kinh nghiệm' : 'Experience'}
            </h4>
            <p className="text-gray-700 text-sm">{staff.experience}</p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">
              {lang === 'vi' ? 'Chuyên môn' : 'Specialties'}
            </h4>
            <ul className="text-sm text-gray-600 space-y-1">
              {staff.specialties.slice(0, 3).map((spec, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-ivy-primary mt-1">•</span>
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
