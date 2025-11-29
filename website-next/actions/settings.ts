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

export async function updateFinanceSettings(data: any) {
  const payload = await getPayloadClient()
  
  try {
    await payload.updateGlobal({
      slug: 'finance-settings',
      data: {
        currency: {
          code: data.currencyCode,
          symbol: data.currencySymbol,
        },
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
      },
    })
    
    revalidatePath('/webapp/settings')
    return { success: true }
  } catch (error) {
    console.error('Error updating module config:', error)
    return { success: false, error: 'Failed to update module config' }
  }
}
