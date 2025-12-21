'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";

export async function createRoster(prevState: any, formData: FormData) {
  const payload = await getPayloadClient();

  const staffId = formData.get('staffId') as string;
  const locationId = formData.get('locationId') as string;
  const date = formData.get('date') as string;
  const shift = formData.get('shift') as string;

  if (!staffId || !locationId || !date || !shift) {
    return { message: 'Missing required fields' };
  }

  try {
    await payload.create({
      collection: 'rosters',
      data: {
        staff: staffId,
        location: locationId,
        date: new Date(date).toISOString(),
        shift: shift as any,
        status: 'scheduled',
      },
    });

    revalidatePath(`/admin/staff/${staffId}`);
    return { message: 'Shift assigned successfully', success: true };
  } catch (error) {
    console.error('Failed to create roster:', error);
    return { message: 'Failed to assign shift' };
  }
}

export async function createReview(prevState: any, formData: FormData) {
  const payload = await getPayloadClient();

  const staffId = formData.get('staffId') as string;
  const period = formData.get('period') as string;
  const overallScore = parseFloat(formData.get('overallScore') as string);
  const strengths = formData.get('strengths') as string;
  const improvements = formData.get('improvements') as string;
  const reviewDate = formData.get('reviewDate') as string;

  if (!staffId || !period || isNaN(overallScore)) {
    return { message: 'Missing required fields' };
  }

  try {
    await payload.create({
      collection: 'performance-reviews' as any,
      data: {
        staff: staffId,
        period,
        reviewDate: new Date(reviewDate).toISOString(),
        overallScore,
        strengths,
        improvements,
      },
    });

    revalidatePath(`/admin/staff/${staffId}`);
    return { message: 'Review created successfully', success: true };
  } catch (error) {
    console.error('Failed to create review:', error);
    return { message: 'Failed to create review' };
  }
}

export async function updateStaff(staffId: string, formData: FormData) {
  const payload = await getPayloadClient();

  const name = formData.get('name') as string;
  const title = formData.get('title') as string;
  const phone = formData.get('phone') as string;
  const experience = formData.get('experience') as string;
  const bio = formData.get('bio') as string;

  try {
    await payload.update({
      collection: 'staff',
      id: staffId,
      data: {
        name,
        title,
        phone,
        experience,
        bio,
      } as any,
    });

    revalidatePath(`/webapp/staff/${staffId}`);
    return { message: 'Staff updated successfully', success: true };
  } catch (error) {
    console.error('Failed to update staff:', error);
    return { message: 'Failed to update staff' };
  }
}
