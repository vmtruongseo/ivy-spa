import { getPayload } from 'payload'
import config from '../../payload.config'

async function audit() {
  const payload = await getPayload({ config })

  console.log('🔍 Starting Content Audit...')

  // 1. Services
  const services = await payload.find({
    collection: 'services',
    limit: 1000,
  })

  console.log(`\n📋 Checking ${services.totalDocs} Services...`)
  let servicesIssues = 0
  services.docs.forEach((doc: any) => {
    const issues: any[] = []
    if (!doc.image) issues.push('Missing Main Image')
    if (!doc.description?.vi) issues.push('Missing VI Description')
    if (!doc.description?.en) issues.push('Missing EN Description')

    if (issues.length > 0) {
      console.log(`  ❌ [${doc.name?.vi || doc.id}]: ${issues.join(', ')}`)
      servicesIssues++
    }
  })
  if (servicesIssues === 0) console.log('  ✅ All Services look good!')

  // 2. Blogs
  const blogs = await payload.find({
    collection: 'posts',
    limit: 1000,
  })

  console.log(`\n📝 Checking ${blogs.totalDocs} Blog Posts...`)
  let blogIssues = 0
  blogs.docs.forEach((doc: any) => {
    const issues: any[] = []
    if (!doc.image) issues.push('Missing Featured Image')
    if (!doc.content?.root?.children?.length) issues.push('Empty Content')

    if (issues.length > 0) {
      console.log(`  ❌ [${doc.title?.vi || doc.id}]: ${issues.join(', ')}`)
      blogIssues++
    }
  })
  if (blogIssues === 0) console.log('  ✅ All Blogs look good!')

  // 3. Staff
  const staff = await payload.find({
    collection: 'staff',
    limit: 1000,
  })

  console.log(`\nbusts_in_silhouette Checking ${staff.totalDocs} Staff Profiles...`)
  let staffIssues = 0
  staff.docs.forEach((doc: any) => {
    const issues: any[] = []
    if (!doc.image) issues.push('Missing Profile Image')
    if (!doc.role?.vi) issues.push('Missing Role')

    if (issues.length > 0) {
      console.log(`  ❌ [${doc.name?.vi || doc.id}]: ${issues.join(', ')}`)
      staffIssues++
    }
  })
  if (staffIssues === 0) console.log('  ✅ All Staff profiles look good!')

  process.exit(0)
}

audit()
