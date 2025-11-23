import consentFormsData from '@/public/assets/data/consent-forms.json';

export interface ConsentForm {
  id: string;
  formNumber: number;
  applicableServices: string[];
  requiredFor: 'first-visit' | 'procedure' | 'optional';
  title: { vi: string; en: string };
  description: { vi: string; en: string };
  introText?: { vi: string; en: string };
  sections?: any[];
  risks?: any;
  contraindications?: any;
  clientResponsibilities?: any;
  patientAgreement?: any;
}

export const getAllConsentForms = (): Record<string, ConsentForm> => {
  return (consentFormsData as any).consentForms;
};

export const getConsentFormById = (formId: string): ConsentForm | undefined => {
  return (consentFormsData as any).consentForms[formId];
};

export const getRequiredFormsForService = (serviceId: string): string[] => {
  const mapping = (consentFormsData as any).serviceConsentMapping;
  return mapping[serviceId] || [];
};
