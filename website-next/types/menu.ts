export interface MenuItem {
  label: {
    vi: string;
    en: string;
  };
  href: string;
  icon?: string;
  subSections?: MenuItem[];
}

export interface MenuSection {
  title: {
    vi: string;
    en: string;
  };
  items: MenuItem[];
}

export interface FeaturedCard {
  title: {
    vi: string;
    en: string;
  };
  description: {
    vi: string;
    en: string;
  };
  image: string;
  href: string;
  ctaLabel: {
    vi: string;
    en: string;
  };
}

export interface StandardMenuColumn {
  type: 'standard';
  title: {
    vi: string;
    en: string;
  };
  items: MenuItem[];
  subSections?: MenuSection[];
}

export interface FeaturedMenuColumn {
  type: 'featured';
  items: FeaturedCard[];
}

export type MenuColumn = StandardMenuColumn | FeaturedMenuColumn;

export interface MegaMenu {
  gridColumns?: number;
  columns: MenuColumn[];
}

export interface MainNavItem {
  id: string;
  label: {
    vi: string;
    en: string;
  };
  href: string;
  megamenu?: MegaMenu;
}

export interface MenuConfig {
  mainNav: MainNavItem[];
}
