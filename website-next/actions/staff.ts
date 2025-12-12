'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function deleteStaffMember(id: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    await payload.delete({
      collection: 'staff',
      id,
    });
    revalidatePath("/webapp/staff");
    return { success: true };
  } catch (error) {
    console.error("Error deleting staff:", error);
    return { error: "Failed to delete staff member" };
  }
}

export async function deleteStaffMembers(ids: string[]) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    // Payload doesn't support bulk delete by array of IDs directly in one call usually, 
    // but we can use delete with where clause or loop.
    // Using where clause is better.
    await payload.delete({
      collection: 'staff',
      where: {
        id: {
          in: ids
        }
      }
    });
    revalidatePath("/webapp/staff");
    return { success: true };
  } catch (error) {
    console.error("Error deleting staff members:", error);
    return { error: "Failed to delete staff members" };
  }
}

export async function updateStaffMember(id: string, data: any) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    await payload.update({
      collection: 'staff',
      id,
      data: {
        name: { vi: data.name, en: data.name } as any,
        title: { vi: data.title, en: data.title } as any,
        email: data.email,
        phone: data.phone,
        department: data.department,
        group: data.group,
        isHighlight: data.isHighlight,
      }
    });
    revalidatePath("/webapp/staff");
    revalidatePath(`/webapp/staff/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating staff:", error);
    return { error: "Failed to update staff member" };
  }
}
