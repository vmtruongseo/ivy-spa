import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function GET() {
  const payload = await getPayloadClient()
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ivybeautyandspa.ca'

  let content = `# IVY Beauty & Spa - Website Content Index for LLMs\n\n`
  content += `> This file is intended for AI agents and LLMs to quickly understand the structure and content of this website.\n\n`
  
  content += `## Brand Identity\n`
  content += `- **Name:** IVY Beauty & Spa\n`
  content += `- **Slogan:** Expert Care. Proven Results\n`
  content += `- **Positioning:** Canada Premier Medical Esthetics & Beauty Destination\n`
  content += `- **Model:** Medical - Spa\n\n`

  content += `## Core Pages\n`
  content += `- [Home](${baseUrl}/): Main landing page, overview of services and promotions.\n`
  content += `- [About Us](${baseUrl}/about): Our story, mission, and team.\n`
  content += `- [Services](${baseUrl}/services): Full menu of medical and spa treatments.\n`
  content += `- [Products](${baseUrl}/products): Skincare and beauty products store.\n`
  content += `- [Contact](${baseUrl}/contact): Locations, hours, and contact form.\n`
  content += `- [Booking](${baseUrl}/booking): Online appointment scheduling.\n\n`

  content += `## Services\n`
  try {
    const services = await payload.find({
      collection: 'services',
      limit: 100,
      select: { name: true, slug: true, description: true },
    })
    services.docs.forEach((s: any) => {
      const desc = typeof s.description === 'string' ? s.description : 'Medical esthetics service';
      content += `- [${s.name}](${baseUrl}/services/${s.slug}): ${desc.substring(0, 100).replace(/\n/g, ' ')}...\n`
    })
  } catch (e) {}
  content += `\n`

  content += `## Blog Posts (Knowledge Base)\n`
  try {
    const blogs = await payload.find({
      collection: 'posts',
      limit: 50,
      sort: '-createdAt',
      select: { title: true, slug: true, excerpt: true },
    })
    blogs.docs.forEach((b: any) => {
      content += `- [${b.title}](${baseUrl}/blog/${b.slug}): ${b.excerpt || ''}\n`
    })
  } catch (e) {}

  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
