import { Payload } from 'payload';

/**
 * Service to handle Treatment Package logic (Wallet/Ledger).
 * This resides in EMR module but is used by Sales and Service Ops.
 */

interface CreatePackageParams {
  payload: Payload;
  customerId: string;
  serviceId: string;
  orderId: string;
  sessionCount: number;
  classification: 'wellness' | 'clinical';
  title: string;
  policy?: 'fixed' | 'unlimited';
  outcomeGoal?: string;
  isOutcomeBased?: boolean;
  payoutStatus?: 'held' | 'released';
  endDate?: string;
}

/**
 * Creates a new Treatment Course (Package Wallet) for a customer.
 * Called by Sales module when an Order is paid.
 */
export const createCourseFromOrder = async ({
  payload,
  customerId,
  serviceId,
  orderId,
  sessionCount,
  classification,
  title,
  policy = 'fixed',
  outcomeGoal,
  isOutcomeBased = false,
  payoutStatus = 'released',
  endDate,
}: CreatePackageParams) => {
  try {
    const course = await payload.create({
      collection: 'treatment-courses',
      data: {
        title,
        customer: customerId,
        service: serviceId,
        order: orderId,
        classification,
        policy,
        outcomeGoal,
        isOutcomeBased,
        payoutStatus,
        status: 'active',
        startDate: new Date().toISOString(),
        endDate,
        totalSessions: sessionCount,
        completedSessions: 0,
        notes: `Auto-created from Order #${orderId}`,
      } as any,
    });

    return course;
  } catch (error) {
    console.error('Error creating treatment course from order:', error);
    throw error;
  }
};

/**
 * Deducts a session from a Treatment Course.
 * Called by Service Ops module when a Booking is completed.
 */
export const deductSession = async (
  payload: Payload,
  courseId: string,
  bookingId: string
) => {
  try {
    const course = await payload.findByID({
      collection: 'treatment-courses',
      id: courseId,
    });

    if (!course) {
      throw new Error('Treatment course not found');
    }

    if (course.status !== 'active') {
      throw new Error('Treatment course is not active');
    }

    const currentCompleted = course.completedSessions || 0;
    const total = course.totalSessions || 1;
    const isUnlimited = (course as any).policy === 'unlimited';

    // Only check limit if NOT unlimited
    if (!isUnlimited && currentCompleted >= total) {
      throw new Error('No sessions remaining in this package');
    }

    const newCompleted = currentCompleted + 1;
    
    // If unlimited, never auto-complete based on count. 
    // If fixed, complete when max reached.
    const newStatus = (!isUnlimited && newCompleted >= total) ? 'completed' : 'active';

    const updatedCourse = await payload.update({
      collection: 'treatment-courses',
      id: courseId,
      data: {
        completedSessions: newCompleted,
        status: newStatus,
        // We could add a log entry here if we had a sub-collection for session logs
      },
    });

    return updatedCourse;
  } catch (error) {
    console.error('Error deducting session:', error);
    throw error;
  }
};

/**
 * Gets the "Wallet" of active packages for a customer.
 * Returns both Wellness and Clinical packages.
 */
export const getCustomerPackageWallet = async (
  payload: Payload,
  customerId: string
) => {
  try {
    const courses = await payload.find({
      collection: 'treatment-courses',
      where: {
        customer: {
          equals: customerId,
        },
        status: {
          equals: 'active',
        },
      },
    });

    return courses.docs.map(course => ({
      id: course.id,
      title: course.title,
      classification: (course as any).classification,
      total: course.totalSessions,
      used: course.completedSessions,
      remaining: (course.totalSessions || 0) - (course.completedSessions || 0),
      service: course.service,
    }));
  } catch (error) {
    console.error('Error fetching customer wallet:', error);
    return [];
  }
};
