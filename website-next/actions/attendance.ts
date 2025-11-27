'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function checkIn(locationId?: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const payload = await getPayloadClient();
  const now = new Date();
  const today = now.toISOString().split('T')[0];

  try {
    // Check if already checked in today
    const { docs: existing } = await payload.find({
        collection: 'attendance',
        where: {
            staff: { equals: session.user.id },
            date: { equals: today }
        }
    });

    if (existing.length > 0) {
        return { error: "Already checked in today" };
    }

    await payload.create({
      collection: 'attendance',
      data: {
        staff: session.user.id,
        date: today,
        checkInTime: now.toISOString(),
        status: 'present',
        location: locationId
      },
    });
    revalidatePath("/webapp/staff/attendance");
    return { success: true };
  } catch (error) {
    console.error("Error checking in:", error);
    return { error: "Failed to check in" };
  }
}

export async function checkOut() {
    const session = await auth();
    if (!session?.user) return { error: "Unauthorized" };
  
    const payload = await getPayloadClient();
    const today = new Date().toISOString().split('T')[0];
  
    try {
      const { docs: existing } = await payload.find({
          collection: 'attendance',
          where: {
              staff: { equals: session.user.id },
              date: { equals: today }
          }
      });
  
      if (existing.length === 0) {
          return { error: "No check-in record found for today" };
      }

      const record = existing[0];
      if (record.checkOutTime) {
          return { error: "Already checked out" };
      }
  
      await payload.update({
        collection: 'attendance',
        id: record.id,
        data: {
          checkOutTime: new Date().toISOString(),
        },
      });
      revalidatePath("/webapp/staff/attendance");
      return { success: true };
    } catch (error) {
      console.error("Error checking out:", error);
      return { error: "Failed to check out" };
    }
  }
