export const MODULES = {
  crm: {
    enabled: true,
    features: {
      customer360: true,
      loyalty: true,
      membership: true,
    },
  },
  medical: {
    enabled: true,
    features: {
      emr: true, // Electronic Medical Records
      prescriptions: true,
      consents: true,
    },
  },
  sales: {
    enabled: true,
    features: {
      pos: true,
      bookings: true,
      giftCards: false, // Future roadmap
      coupons: false,   // Future roadmap
    },
  },
  inventory: {
    enabled: true,
    features: {
      multiBranch: true,
      stockTake: true,
      procurement: true,
    },
  },
  finance: {
    enabled: true,
    features: {
      expenses: true,
      pnl: true,
      payroll: true,
    },
  },
  assets: {
    enabled: false, // Future roadmap
    features: {
      roomManagement: false,
      deviceTracking: false,
    },
  },
  enterprise: {
    enabled: false, // Future roadmap
    features: {
      sop: false,
      kpi: false,
    },
  },
} as const;

export type ModuleConfig = typeof MODULES;

export const isModuleEnabled = (module: keyof ModuleConfig) => {
  return MODULES[module]?.enabled ?? false;
};

export const isFeatureEnabled = <K extends keyof ModuleConfig>(
  module: K, 
  feature: keyof ModuleConfig[K]['features']
) => {
  // @ts-ignore
  return (MODULES[module]?.enabled && MODULES[module]?.features?.[feature]) ?? false;
};
