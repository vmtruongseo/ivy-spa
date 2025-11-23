export interface AftercareInstruction {
  timeline: string;
  icon?: string;
  dos: string[];
  donts: string[];
}

export interface AftercareContent {
  title?: string;
  subtitle?: string;
  instructions: AftercareInstruction[];
  generalTips: string[];
  warningSigns: string[];
  followUp: {
    schedule: string;
    phone: string;
    note: string;
  };
}

export interface AftercareData {
  [key: string]: {
    en: AftercareContent;
    vi: AftercareContent;
  };
}
