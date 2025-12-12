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

    // 4. Check which ones are already signed by this customer
    // We need to find signed consents for this customer AND for the required templates.
    const requiredFormIds = consentForms.docs.map((doc) => doc.id);
    
    let signedConsentsQuery: any = {
      and: [
        {
          template: {
            in: requiredFormIds,
          },
        },
      ],
    };

    if (customerId) {
      // If we have a customer ID, check all their signed consents
      signedConsentsQuery.and.push({
        customer: {
          equals: customerId,
        },
      });
    } else {
      // If no customer ID (guest?), fallback to checking just this booking
      signedConsentsQuery.and.push({
        booking: {
          equals: id,
        },
      });
    }

    const signedConsents = await payload.find({
      collection: 'signed-consents',
      where: signedConsentsQuery,
      limit: 100,
      sort: '-signedAt', // Get latest first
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
    const results = consentForms.docs.map((form) => {
      // Find the LATEST signed consent for this form
      const signedInstance = signedConsents.docs.find((s: any) => {
        const tId = typeof s.template === 'string' ? s.template : s.template.id;
        return tId === form.id;
      });

      let isSigned = false;
      let signedDate = null;

      if (signedInstance) {
        const signedAt = new Date(signedInstance.signedAt || signedInstance.createdAt);
        const validityDays = form.validityPeriod;

        if (!validityDays) {
          // No expiration -> Valid forever
          isSigned = true;
        } else {
          const expirationDate = new Date(signedAt.getTime() + validityDays * 24 * 60 * 60 * 1000);
          if (expirationDate > new Date()) {
            isSigned = true;
          }
        }
        
        if (isSigned) {
          signedDate = signedInstance.signedAt || signedInstance.createdAt;
        }
      }

      return {
        ...form,
        content: replacePlaceholders(form.content, replacements),
        isSigned: isSigned,
        signedDate: signedDate,
      };
    });

    // Fetch clinical settings
    const clinicalSettings = await payload.findGlobal({
        slug: 'clinical-settings',
    });
    const enableTherapistSignature = clinicalSettings?.emrCompliance?.enableTherapistSignature ?? false;

    return NextResponse.json({ 
      bookingId: id,
      customerId: customerId,
      services: serviceIds,
      consents: results,
      settings: {
        enableTherapistSignature
      }
    });

  } catch (error) {
    console.error('Error fetching required consents:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
