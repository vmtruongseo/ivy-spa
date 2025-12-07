'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
// import { checkPermission } from "@/lib/permissions";

export async function createPackage(data: any) {
    const session = await auth();
    if (!session?.user) {
      return { success: false, error: "Unauthorized" };
    }
  
    const payload = await getPayloadClient();
    
    // TODO: Add permission check
    // const currentUser = await payload.findByID({ collection: 'users', id: session.user.id });
    // if (!checkPermission(currentUser, 'service-ops:packages:create')) { ... }

    try {
      console.log("Creating package with data:", JSON.stringify(data, null, 2));
      
      // Workaround for locale: 'all' issue in Local API
      // 1. Create with default locale (en)
      const defaultLocale = 'en';
      const createData = { ...data };
      
      // Handle localized fields for creation
      if (data.name && typeof data.name === 'object') {
          createData.name = data.name[defaultLocale] || Object.values(data.name)[0];
      }
      if (data.description && typeof data.description === 'object') {
          createData.description = data.description[defaultLocale] || Object.values(data.description)[0] || '';
      }

      const result = await payload.create({
        collection: 'packages' as any,
        data: createData,
        locale: defaultLocale as any,
      });

      // 2. Update with other locales (vi)
      const otherLocales = ['vi'];
      for (const loc of otherLocales) {
          const updateData: any = {};
          let hasUpdate = false;
          
          if (data.name && typeof data.name === 'object' && data.name[loc]) {
              updateData.name = data.name[loc];
              hasUpdate = true;
          }
          if (data.description && typeof data.description === 'object' && data.description[loc]) {
              updateData.description = data.description[loc];
              hasUpdate = true;
          }
          
          if (hasUpdate) {
              await payload.update({
                  collection: 'packages' as any,
                  id: result.id,
                  data: updateData,
                  locale: loc as any
              });
          }
      }
  
      revalidatePath('/webapp/services/packages');
      return { success: true };
    } catch (error: any) {
      console.error("Error creating package:", error);
      return { success: false, error: error.message || "Failed to create package" };
    }
}

export async function updatePackage(id: string, data: any) {
    const session = await auth();
    if (!session?.user) {
      return { success: false, error: "Unauthorized" };
    }
  
    const payload = await getPayloadClient();
    
    try {
      console.log("Updating package:", id, data);
      
      // Handle localized fields for update
      const locales = ['en', 'vi'];
      
      for (const loc of locales) {
          const updateData: any = { ...data };
          
          // If name/description are objects, extract the locale specific value
          if (data.name && typeof data.name === 'object') {
              updateData.name = data.name[loc];
          }
          if (data.description && typeof data.description === 'object') {
              updateData.description = data.description[loc];
          }
          
          // Only update if we have data for this locale or if there are other fields
          if (updateData.name !== undefined || updateData.description !== undefined || Object.keys(data).length > 2) {
             await payload.update({
                collection: 'packages' as any,
                id: id,
                data: updateData,
                locale: loc as any,
             });
          }
      }
  
      revalidatePath('/webapp/services/packages');
      return { success: true };
    } catch (error: any) {
      console.error("Error updating package:", error);
      return { success: false, error: error.message || "Failed to update package" };
    }
}
