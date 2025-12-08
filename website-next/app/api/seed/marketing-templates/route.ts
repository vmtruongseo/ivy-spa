import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const payload = await getPayloadClient();

    const templates = [
      // --- BIRTHDAY ---
      {
        name: 'Happy Birthday - Classic',
        type: 'coupon',
        category: 'birthday',
        design: {
          backgroundColor: '#FFFAFB', // Snow White
          textColor: '#2B2C28', // Ink Black
          layout: 'classic',
        },
        content: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    text: 'Chúc mừng sinh nhật! IVY Spa gửi tặng bạn món quà đặc biệt nhân ngày ý nghĩa này.',
                    version: 1,
                  },
                ],
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          },
        },
      },
      {
        name: 'Happy Birthday - Email',
        type: 'email',
        category: 'birthday',
        design: {
          backgroundColor: '#ffffff',
          textColor: '#333333',
          layout: 'modern',
        },
        htmlContent: `
<!DOCTYPE html>
<html>
<head>
<style>
  body { font-family: 'Futura', sans-serif; color: #2B2C28; }
  .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFFAFB; border: 1px solid #e5e5e5; }
  .header { text-align: center; padding-bottom: 20px; border-bottom: 1px solid #0ABAB5; }
  .content { padding: 30px 0; text-align: center; }
  .btn { display: inline-block; padding: 12px 24px; background-color: #0ABAB5; color: white; text-decoration: none; border-radius: 4px; font-weight: bold; }
  .footer { text-align: center; font-size: 12px; color: #999; margin-top: 20px; }
</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="font-family: 'Playfair Display', serif; color: #0ABAB5;">Happy Birthday!</h1>
    </div>
    <div class="content">
      <p>Chúc mừng sinh nhật <strong>{{name}}</strong>!</p>
      <p>IVY Spa xin gửi tặng bạn ưu đãi giảm giá <strong>{{discount}}</strong> cho dịch vụ bất kỳ trong tháng sinh nhật của bạn.</p>
      <br/>
      <a href="{{link}}" class="btn">Nhận Quà Ngay</a>
    </div>
    <div class="footer">
      <p>IVY Beauty & Spa - Timeless Elegance</p>
    </div>
  </div>
</body>
</html>
        `,
      },

      // --- HOLIDAYS ---
      {
        name: 'Tet Holiday - Luxury Gold',
        type: 'coupon',
        category: 'holiday',
        design: {
          backgroundColor: '#BF9850', // Gold
          textColor: '#FFFFFF',
          layout: 'modern',
        },
        content: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    text: 'Chúc Mừng Năm Mới! Khai xuân như ý - Phú quý toàn gia.',
                    version: 1,
                  },
                ],
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          },
        },
      },
      {
        name: 'Womens Day (8/3) - Elegant',
        type: 'coupon',
        category: 'holiday',
        design: {
          backgroundColor: '#0ABAB5', // Tiffany Blue
          textColor: '#FFFFFF',
          layout: 'minimal',
        },
        content: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    text: 'Mừng ngày Quốc tế Phụ nữ 8/3. Tôn vinh vẻ đẹp của bạn.',
                    version: 1,
                  },
                ],
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          },
        },
      },
      {
        name: 'Vietnamese Womens Day (20/10)',
        type: 'coupon',
        category: 'holiday',
        design: {
          backgroundColor: '#FFFAFB',
          textColor: '#2B2C28',
          layout: 'classic',
        },
        content: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    text: 'Chào mừng ngày Phụ nữ Việt Nam 20/10. Quà tặng yêu thương.',
                    version: 1,
                  },
                ],
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          },
        },
      },

      // --- ANNIVERSARY ---
      {
        name: 'Customer Anniversary',
        type: 'email',
        category: 'anniversary',
        design: {
          backgroundColor: '#FFFAFB',
          textColor: '#2B2C28',
          layout: 'classic',
        },
        htmlContent: `
<!DOCTYPE html>
<html>
<head>
<style>
  body { font-family: 'Futura', sans-serif; color: #2B2C28; }
  .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FFFAFB; border: 1px solid #e5e5e5; }
  .header { text-align: center; padding-bottom: 20px; border-bottom: 1px solid #BF9850; }
  .content { padding: 30px 0; text-align: center; }
  .btn { display: inline-block; padding: 12px 24px; background-color: #BF9850; color: white; text-decoration: none; border-radius: 4px; font-weight: bold; }
</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="font-family: 'Playfair Display', serif; color: #BF9850;">Kỷ Niệm Đồng Hành</h1>
    </div>
    <div class="content">
      <p>Xin chào <strong>{{name}}</strong>,</p>
      <p>Cảm ơn bạn đã đồng hành cùng IVY Spa trong suốt 1 năm qua.</p>
      <p>Chúng tôi xin gửi tặng bạn món quà tri ân đặc biệt.</p>
      <br/>
      <a href="{{link}}" class="btn">Xem Quà Tặng</a>
    </div>
  </div>
</body>
</html>
        `,
      },
    ];

    let createdCount = 0;
    for (const template of templates) {
      const existing = await payload.find({
        collection: 'marketing-templates',
        where: { name: { equals: template.name } },
      });

      if (existing.docs.length === 0) {
        await payload.create({
          collection: 'marketing-templates',
          data: template as any,
        });
        createdCount++;
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Seeded ${createdCount} marketing templates`,
      total: templates.length 
    });
  } catch (error) {
    console.error('Seeding error:', error);
    return NextResponse.json({ error: 'Failed to seed templates' }, { status: 500 });
  }
}
