import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const payload = await getPayloadClient();

    // 1. Fetch the booking to get the services
    const booking = await payload.findByID({
      collection: 'bookings',
      id: id,
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // 2. Extract Service IDs
    // booking.service can be string, object, or array of both depending on depth
    // We assume depth=0 or we map it.
    // If depth > 0, service objects have .id
    
    let serviceIds: string[] = [];

    if (Array.isArray(booking.service)) {
      serviceIds = booking.service.map((s: any) => (typeof s === 'string' ? s : s.id));
    } else if (booking.service) {
      const s: any = booking.service;
      serviceIds = [typeof s === 'string' ? s : s.id];
    }

    // Extract Customer ID (User ID) correctly
    let customerId = null;
    if (booking.customer) {
        // booking.customer is a Group field, so it's an object
        const customerGroup = booking.customer as any;
        if (customerGroup.user) {
            customerId = typeof customerGroup.user === 'string' ? customerGroup.user : customerGroup.user.id;
        }
    }

    if (serviceIds.length === 0) {
      return NextResponse.json({ requiredConsents: [] });
    }

    // 3. Find Consent Forms that apply to these services
    const consentForms = await payload.find({
      collection: 'consent-forms',
      where: {
        and: [
          {
            isActive: {
              equals: true,
            },
          },
          {
            or: [
              {
                requiredServices: {
                  in: serviceIds,
                },
              },
              {
                isRequiredForAllServices: {
                  equals: true,
                },
              },
            ],
          },
        ],
      },
    });

    // 4. Check which ones are already signed
    const signedConsents = await payload.find({
      collection: 'signed-consents',
      where: {
        booking: {
          equals: id,
        },
      },
    });

    const signedTemplateIds = signedConsents.docs.map((doc: any) => 
      typeof doc.template === 'string' ? doc.template : doc.template.id
    );

    // Helper to replace placeholders in Lexical content
    const replacePlaceholders = (content: any, replacements: Record<string, string>) => {
      if (!content) return content;
      const newContent = JSON.parse(JSON.stringify(content));

      const traverse = (node: any) => {
        if (node.text && typeof node.text === 'string') {
          let text = node.text;
          Object.entries(replacements).forEach(([key, value]) => {
            text = text.replace(new RegExp(`{{${key}}}`, 'g'), value || '');
          });
          node.text = text;
        }
        if (node.children && Array.isArray(node.children)) {
          node.children.forEach(traverse);
        }
      };

      if (newContent.root) {
        traverse(newContent.root);
      }
      return newContent;
    };

    const replacements = {
      customerName: booking.customer.name,
      customerPhone: booking.customer.phone,
      customerEmail: booking.customer.email || '',
      bookingDate: new Date(booking.startTime).toLocaleDateString('vi-VN'),
      bookingTime: new Date(booking.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    // 5. Map results to include status
    const results = consentForms.docs.map((form) => ({
      ...form,
      content: replacePlaceholders(form.content, replacements),
      isSigned: signedTemplateIds.includes(form.id),
      signedDate: signedConsents.docs.find((s: any) => {
        const tId = typeof s.template === 'string' ? s.template : s.template.id;
        return tId === form.id;
      })?.signedAt || null,
    }));

    return NextResponse.json({ 
      bookingId: id,
      customerId: customerId,
      services: serviceIds,
      consents: results 
    });

  } catch (error) {
    console.error('Error fetching required consents:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
