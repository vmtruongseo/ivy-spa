import { getPayloadClient } from '@/lib/payload'
import { redirect } from 'next/navigation'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const slug = params.slug
  const payload = await getPayloadClient()

  try {
    const result = await payload.find({
      collection: 'nfc-short-links',
      where: {
        slug: {
          equals: slug,
        },
        active: {
          equals: true,
        },
      },
    })

    if (result.docs.length > 0) {
      const link = result.docs[0]

      // Increment clicks asynchronously (fire and forget)
      payload.update({
        collection: 'nfc-short-links',
        id: link.id,
        data: {
          clicks: (link.clicks || 0) + 1,
        },
      }).catch(err => console.error('Error incrementing clicks:', err))

      // Handle different types
      if (link.type === 'url') {
        return NextResponse.redirect(link.destination)
      } else if (link.type === 'wifi') {
        // For WiFi, we might want to show a page with QR code or just redirect to the raw string?
        // Usually WiFi strings are handled by QR codes, but if clicked, maybe show a page.
        // For now, let's just redirect to the destination string if it's a URL, otherwise show a simple page?
        // If destination is "WIFI:...", browsers might not handle it directly as a redirect.
        // We'll assume for now it's a redirectable URI or we serve a page.
        // Let's serve a simple HTML page for WiFi/vCard if it's not a URL.
        
        return new NextResponse(`
          <html>
            <head><title>Redirecting...</title></head>
            <body>
              <p>Opening content...</p>
              <script>window.location.href = "${link.destination}";</script>
            </body>
          </html>
        `, {
          headers: { 'Content-Type': 'text/html' },
        })
      }
      
      return NextResponse.redirect(link.destination)
    }

    return new NextResponse('Link not found', { status: 404 })
  } catch (error) {
    console.error('Error handling short link:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}
