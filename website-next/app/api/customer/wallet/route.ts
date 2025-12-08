import { getPayloadClient } from "@/lib/payload";
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await auth();
    const { phone, otp } = await req.json();
    const payload = await getPayloadClient();

    let customerId: string | undefined;

    if (session?.user?.email) {
      // Logged in user: Find customer by email
      const { docs: customers } = await payload.find({
        collection: 'customers',
        where: { email: { equals: session.user.email } },
        limit: 1,
      });
      if (customers.length > 0) {
        customerId = customers[0].id;
      }
    } else if (phone) {
      // Guest: Verify OTP (Mock: 1234)
      if (otp !== '1234') {
        return NextResponse.json({ error: 'Mã OTP không chính xác' }, { status: 400 });
      }

      const { docs: customers } = await payload.find({
        collection: 'customers',
        where: { phone: { equals: phone } },
        limit: 1,
      });
      
      if (customers.length > 0) {
        customerId = customers[0].id;
      }
    } else {
        return NextResponse.json({ error: 'Vui lòng đăng nhập hoặc nhập số điện thoại' }, { status: 400 });
    }

    if (!customerId) {
      return NextResponse.json({ wallet: [] });
    }

    // Fetch Active Treatment Courses
    const { docs: courses } = await payload.find({
      collection: 'treatment-courses',
      where: {
        and: [
          { customer: { equals: customerId } },
          { status: { equals: 'active' } }
        ]
      },
      depth: 2, // Populate package details
    });

    // Format for frontend
    const wallet = courses.map((course: any) => {
        const pkgName = typeof course.package === 'object' ? course.package?.name : 'Custom Package';
        const title = typeof pkgName === 'object' ? pkgName.vi : pkgName; // Handle localization
        
        // Calculate remaining sessions
        let remaining = 0;
        let total = 0;
        
        if (course.items && Array.isArray(course.items)) {
            course.items.forEach((item: any) => {
                remaining += item.remaining || 0;
                total += (item.remaining || 0) + (item.used || 0); // Approximate total if not stored
            });
        } else {
            // Legacy fallback
            total = course.totalSessions || 0;
            remaining = total - (course.completedSessions || 0);
        }

        return {
            id: course.id,
            name: course.title || title,
            remaining,
            total: total || remaining, // Fallback
            items: course.items,
            expiryDate: course.endDate,
        };
    });

    return NextResponse.json({ wallet });

  } catch (error) {
    console.error('Wallet fetch error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
