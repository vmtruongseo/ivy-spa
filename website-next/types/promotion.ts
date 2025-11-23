export interface Promotion {
  id: string;
  title: {
    vi: string;
    en: string;
  };
  description: {
    vi: string;
    en: string;
  };
  discount: string;
  validUntil: string;
  image: string;
  code: string;
}
