import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SERVICES_PATH = path.join(__dirname, '../assets/data/services.json');
const CONSENT_FORMS_PATH = path.join(__dirname, '../assets/data/consent-forms.json');

interface Service {
  id: string;
  requiredConsentForms?: string[];
  [key: string]: any;
}

interface ConsentFormsData {
  consentForms: any;
  serviceConsentMapping: { [key: string]: string[] };
}

interface ServicesData {
  categories: any[];
  services: Service[];
}

function linkConsentForms() {
  try {
    console.log('Reading files...');
    const servicesRaw = fs.readFileSync(SERVICES_PATH, 'utf8');
    const consentFormsRaw = fs.readFileSync(CONSENT_FORMS_PATH, 'utf8');

    const servicesData: ServicesData = JSON.parse(servicesRaw);
    const consentFormsData: ConsentFormsData = JSON.parse(consentFormsRaw);

    const mapping = consentFormsData.serviceConsentMapping;
    let updatedCount = 0;

    console.log('Processing services...');
    servicesData.services = servicesData.services.map(service => {
      if (mapping[service.id]) {
        service.requiredConsentForms = mapping[service.id];
        updatedCount++;
        console.log(`Linked forms for service: ${service.id}`);
      }
      return service;
    });

    fs.writeFileSync(SERVICES_PATH, JSON.stringify(servicesData, null, 2), 'utf8');
    console.log(`Successfully updated ${updatedCount} services with consent form links.`);

  } catch (error) {
    console.error('Error linking consent forms:', error);
  }
}

linkConsentForms();
