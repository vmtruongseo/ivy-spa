import { 
  Building2, 
  User, 
  Building, 
  MapPin, 
  Trophy, 
  Cpu, 
  BadgeCheck, 
  Mail, 
  Map,
  Stethoscope,
  Sparkles,
  Dumbbell,
  Zap,
  Image,
  BookOpen,
  Facebook,
  Instagram,
  Youtube,
  Video,
  Phone,
  Clock,
  LucideIcon
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  business: Building2,
  person: User,
  apartment: Building,
  place: MapPin,
  emoji_events: Trophy,
  biotech: Cpu,
  verified: BadgeCheck,
  email: Mail,
  map: Map,
  healing: Stethoscope,
  face: Sparkles,
  fitness_center: Dumbbell,
  flash_on: Zap,
  image: Image,
  book: BookOpen,
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  video: Video, // Placeholder for TikTok
  phone: Phone,
  clock: Clock
};

interface IconProps {
  name: string;
  className?: string;
}

export function Icon({ name, className }: IconProps) {
  const IconComponent = iconMap[name];
  
  if (!IconComponent) {
    return null;
  }

  return <IconComponent className={className} />;
}
