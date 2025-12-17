'use server'

import { getPayloadClient } from '@/lib/payload'
import { revalidatePath } from 'next/cache'

export async function updateGeneralSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'general-settings',
      data: {
        siteName: data.siteName,
        supportEmail: data.supportEmail,
        phoneNumber: data.phoneNumber,
        address: data.address,
        localization: {
          defaultDateFormat: data.defaultDateFormat,
          defaultLanguage: data.defaultLanguage,
        },
        searchSettings: {
          mode: data.searchMode,
          showInHeader: data.showSearchInHeader,
        },
        security: {
          twoFactorEnabled: data.twoFactorEnabled === 'on' || data.twoFactorEnabled === true,
        },
      },
    })
    
    revalidatePath('/admin/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating general settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateNotificationSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'notification-settings',
      data: {
        pushSettings: {
          globalEnabled: data.pushGlobalEnabled === 'on' || data.pushGlobalEnabled === true,
        },
        bookingConfirmation: {
          enabled: data.bookingEmailEnabled === 'on' || data.bookingEmailEnabled === true,
          subject: data.bookingEmailSubject,
        },
        preTreatment: {
          enabled: data.preTreatmentEnabled === 'on' || data.preTreatmentEnabled === true,
        },
        afterCare: {
          enabled: data.afterCareEnabled === 'on' || data.afterCareEnabled === true,
        },
      },
    })
    
    revalidatePath('/admin/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating notification settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateTrackingSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'marketing-settings',
      data: {
        facebook: {
            pixelId: data.fbPixelId,
        },
        googleAnalyticsId: data.googleAnalyticsId,
        gtmId: data.gtmId,
      },
    })
    
    revalidatePath('/webapp/settings/cookies')
    return { success: true }
  } catch (error) {
    console.error('Error updating tracking settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateFinanceSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'finance-settings',
      data: {
        currency: {
          code: data.currencyCode,
          symbol: data.currencySymbol,
          decimalPlaces: Number(data.decimalPlaces),
        },
        locale: data.locale,
        tax: {
          enableTax: data.enableTax === 'on' || data.enableTax === true,
          taxName: data.taxName,
          taxRate: Number(data.taxRate),
          taxID: data.taxID,
        },
        invoicing: {
          nextInvoiceNumber: Number(data.nextInvoiceNumber),
          invoicePrefix: data.invoicePrefix,
          footerNote: data.footerNote,
        },
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating finance settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateClinicalSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'clinical-settings',
      data: {
        emrCompliance: {
          enableRecordLocking: data.enableRecordLocking === 'on' || data.enableRecordLocking === true,
          lockAfterHours: Number(data.lockAfterHours),
          enableTherapistSignature: data.enableTherapistSignature === 'on' || data.enableTherapistSignature === true,
        },
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating clinical settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateModuleConfig(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'module-config',
      data: {
        enableHr: data.enableHr,
        enableInventory: data.enableInventory,
        enableMarketing: data.enableMarketing,
        enableEmr: data.enableEmr,
        enableAi: data.enableAi,
        enableAnalytics: data.enableAnalytics,
        enableIntegrations: data.enableIntegrations,
        enableSupport: data.enableSupport,
        enableJourneyTracker: data.enableJourneyTracker,
        enableNFC: data.enableNFC,
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating module config:', error)
    return { success: false, error: 'Failed to update module config' }
  }
}

export async function updateCommissionSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'commission-settings',
      data: {
        defaultServiceRate: Number(data.defaultServiceRate),
        defaultProductRate: Number(data.defaultProductRate),
        // Note: gradeRates handling might be complex if it's an array, 
        // for now we might just handle defaults or need a more complex form
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating commission settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateIntegrationSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'integration-settings',
      data: {
        // SMS (Twilio)
        twilioAccountSid: data.twilioAccountSid,
        twilioAuthToken: data.twilioAuthToken,
        twilioFromNumber: data.twilioFromNumber,

        // Online Consultation
        enableOnlineConsultation: data.enableOnlineConsultation === 'on' || data.enableOnlineConsultation === true,
        consultationEnableGoogleMeet: data.consultationEnableGoogleMeet === 'on' || data.consultationEnableGoogleMeet === true,
        consultationEnableZoom: data.consultationEnableZoom === 'on' || data.consultationEnableZoom === true,
        consultationEnableZalo: data.consultationEnableZalo === 'on' || data.consultationEnableZalo === true,
        consultationEnableJitsi: data.consultationEnableJitsi === 'on' || data.consultationEnableJitsi === true,
        consultationEnableInternal: data.consultationEnableInternal === 'on' || data.consultationEnableInternal === true,
        consultationDefaultPlatform: data.consultationDefaultPlatform,
        
        // Zoom Integration
        zoomApiKey: data.zoomApiKey,
        zoomApiSecret: data.zoomApiSecret,
        
        // Google Meet Integration
        googleMeetClientId: data.googleMeetClientId,
        googleMeetClientSecret: data.googleMeetClientSecret,

        // Live Support (Video/Chat)
        enableLiveSupportVideo: data.enableLiveSupportVideo === 'on' || data.enableLiveSupportVideo === true,
        supportEnableGoogleMeet: data.supportEnableGoogleMeet === 'on' || data.supportEnableGoogleMeet === true,
        supportEnableZoom: data.supportEnableZoom === 'on' || data.supportEnableZoom === true,
        supportEnableZalo: data.supportEnableZalo === 'on' || data.supportEnableZalo === true,
        supportEnableJitsi: data.supportEnableJitsi === 'on' || data.supportEnableJitsi === true,
        supportEnableInternal: data.supportEnableInternal === 'on' || data.supportEnableInternal === true,
        supportDefaultPlatform: data.supportDefaultPlatform,

        // Social Channels
        whatsappApiToken: data.whatsappApiToken,
        whatsappPhoneNumberId: data.whatsappPhoneNumberId,
        whatsappVerifyToken: data.whatsappVerifyToken,
        zaloOaSecret: data.zaloOaSecret,
        zaloOaAccessToken: data.zaloOaAccessToken,

        // AI (OpenAI/Gemini)
        openaiApiKey: data.openaiApiKey,
        geminiApiKey: data.geminiApiKey,
        primaryAIProvider: data.primaryAIProvider,
        openaiModel: data.openaiModel,
        geminiModel: data.geminiModel,

        // Marketing
        facebook: {
            enabled: !!data.facebookPixelId,
            pixelId: data.facebookPixelId,
        },
        googleBusiness: {
            enabled: !!data.googleAnalyticsId,
            googleAnalyticsId: data.googleAnalyticsId,
        },
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating integration settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateHrSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'hr-settings',
      data: {
        standardWorkHours: Number(data.standardWorkHours),
        allowRemoteCheckin: data.allowRemoteCheckin === 'on' || data.allowRemoteCheckin === true,
        checkinGracePeriod: Number(data.checkinGracePeriod),
        overtimeMultiplier: Number(data.overtimeMultiplier),
        payPeriod: data.payPeriod,
        currency: data.currency,
        requireApprovalForLeave: data.requireApprovalForLeave === 'on' || data.requireApprovalForLeave === true,
        annualLeaveDays: Number(data.annualLeaveDays),
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating HR settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateInventorySettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'inventory-settings',
      data: {
        lowStockThreshold: Number(data.lowStockThreshold),
        enableAutoReorder: data.enableAutoReorder === 'on' || data.enableAutoReorder === true,
        stockValuationMethod: data.stockValuationMethod,
        defaultTaxRate: Number(data.defaultTaxRate),
        requirePOApproval: data.requirePOApproval === 'on' || data.requirePOApproval === true,
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating inventory settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateMarketingSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'marketing-settings',
      data: {
        enableLoyaltyProgram: data.enableLoyaltyProgram === 'on' || data.enableLoyaltyProgram === true,
        pointsPerCurrencyUnit: Number(data.pointsPerCurrencyUnit),
        redemptionRate: Number(data.redemptionRate),
        defaultEmailSender: data.defaultEmailSender,
        smsProvider: data.smsProvider,
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating marketing settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateTipSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'tip-settings',
      data: {
        eligibility: {
          allowedRoles: data.allowedRoles, // Expecting array of strings
        },
        distribution: {
          defaultMethod: data.defaultMethod,
        },
        digitalTipFee: Number(data.digitalTipFee),
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating tip settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function updateNFCSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'nfc-settings',
      data: {
        fraudDetection: {
          enabled: data.enabled,
          velocityLimitMinutes: Number(data.velocityLimitMinutes),
          maxTransactionsPerWindow: Number(data.maxTransactionsPerWindow),
          maxSpeedKmh: Number(data.maxSpeedKmh),
        },
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating NFC settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

export async function saveNotificationSettings(data: any) {
  const payload = await getPayloadClient();
  try {
    await payload.updateGlobal({
      slug: 'notification-settings',
      data,
    });
    revalidatePath('/webapp/settings/notifications');
    return { success: true };
  } catch (error) {
    console.error('Error saving notification settings:', error);
    return { success: false, error: 'Failed to save settings' };
  }
}

export async function getNotificationSettings() {
  const payload = await getPayloadClient();
  return await payload.findGlobal({
    slug: 'notification-settings',
  });
}
