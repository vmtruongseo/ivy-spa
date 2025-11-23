export interface FooterLink {
  label: {
    vi: string;
    en: string;
  };
  href: string;
}

export interface FooterSection {
  title: {
    vi: string;
    en: string;
  };
  links: FooterLink[];
}

export interface SocialLink {
  platform: string;
  href: string;
  icon: string; // Lucide icon name
}

export interface FooterConfig {
  description: {
    vi: string;
    en: string;
  };
  socials: SocialLink[];
  sections: FooterSection[];
  contact: {
    phone: string;
    email: string;
    hours: {
      vi: string;
      en: string;
    };
  };
  legal: FooterLink[];
}
