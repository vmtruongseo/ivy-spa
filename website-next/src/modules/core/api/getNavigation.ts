import { getPayloadClient } from '@/lib/payload'
import { Navigation } from '@/payload-types'

export async function getNavigation(location: 'header' | 'footer-1' | 'footer-2' | 'footer-3' | 'mobile') {
  try {
    const payload = await getPayloadClient()
    const [viResult, enResult] = await Promise.all([
      payload.find({
        collection: 'navigation',
        where: { location: { equals: location } },
        locale: 'vi',
        depth: 2,
      }),
      payload.find({
        collection: 'navigation',
        where: { location: { equals: location } },
        locale: 'en',
        depth: 2,
      })
    ])

    const vi = viResult.docs[0]
    const en = enResult.docs[0]

    if (!vi && !en) return null

    return { vi, en }
  } catch (error) {
    console.error(`Failed to fetch navigation for location: ${location}`, error)
    return null
  }
}
