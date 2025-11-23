export interface LegalSection {
  id: string;
  title: string;
  icon?: string; // Material icon name or Lucide icon component name
  content: string; // HTML content for the section body
}

export interface LegalDocument {
  slug: string;
  title: string;
  description: string;
  lastUpdated: string;
  sections: LegalSection[];
}
