import { MetadataRoute } from 'next'
import { getPayloadClient } from '@/lib/payload'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ivybeautyandspa.ca/'
  const payload = await getPayloadClient()

  // Static pages
  const staticPages = [
    '',
    '/about',
    '/services',
    '/blog',
    '/contact',
    '/reviews',
    '/videos',
    '/products',
    '/cart',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: route === '' ? 1 : 0.8,
  }))

  // Fetch Services
  let services: MetadataRoute.Sitemap = []
  try {
    const { docs: serviceDocs } = await payload.find({
      collection: 'services',
      limit: 1000,
      select: { slug: true, updatedAt: true },
    })
    services = serviceDocs.map((doc) => ({
      url: `${baseUrl}/services/${doc.slug}`,
      lastModified: new Date(doc.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }))
  } catch (error) {
    console.error('Error fetching services for sitemap:', error)
  }

  // Fetch Blog Posts
  let blogPosts: MetadataRoute.Sitemap = []
  try {
    const { docs: blogDocs } = await payload.find({
      collection: 'blogs',
      limit: 1000,
      select: { slug: true, updatedAt: true },
    })
    blogPosts = blogDocs.map((doc) => ({
      url: `${baseUrl}/blog/${doc.slug}`,
      lastModified: new Date(doc.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))
  } catch (error) {
    console.error('Error fetching blog posts for sitemap:', error)
  }

  // Fetch Products
  let products: MetadataRoute.Sitemap = []
  try {
    const { docs: productDocs } = await payload.find({
      collection: 'products',
      limit: 1000,
      select: { slug: true, updatedAt: true },
    })
    products = productDocs.map((doc) => ({
      url: `${baseUrl}/products/${doc.slug}`,
      lastModified: new Date(doc.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))
  } catch (error) {
    console.error('Error fetching products for sitemap:', error)
  }

  return [...staticPages, ...services, ...blogPosts, ...products]
}
