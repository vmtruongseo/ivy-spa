'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export async function updateCustomer(id: string, data: any) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({
    collection: 'users',
    id: session.user.id,
    depth: 1,
  });

  // Assuming 'crm:customers:update' is the permission key.
  if (!checkPermission(currentUser, 'crm:customers:update')) {
    // Fallback check
    const userRoles = currentUser.roles.map(r => (typeof r === 'string' ? r : r.slug));
    if (!userRoles.includes('admin') && !userRoles.includes('manager') && !userRoles.includes('receptionist')) {
         throw new Error("Permission denied");
    }
  }

  try {
    await payload.update({
      collection: 'customers',
      id,
      data,
    });

    revalidatePath(`/webapp/customers/${id}`);
    revalidatePath('/webapp/customers');
    return { success: true };
  } catch (error) {
    console.error("Error updating customer:", error);
    return { success: false, error: "Failed to update customer" };
  }
}
