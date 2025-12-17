import { getPayload } from 'payload'
import config from '../../payload.config'

async function seed() {
  const payload = await getPayload({ config })

  try {
    console.log('Starting WebApp Menu Seed...')

    const existingMenu = await payload.findGlobal({
      slug: 'webapp-menu',
    })

    const automationItem = {
      label: 'Automation',
      path: '/admin/collections/workflows',
      icon: 'Workflow',
      roles: ['admin', 'manager'] as ("staff" | "admin" | "manager" | "receptionist")[],
      isVisible: true,
    }

    let items = existingMenu.items || []
    
    // Check if Automation already exists
    const exists = items.some((item: any) => item.label === 'Automation')

    if (!exists) {
      items.push(automationItem)
      
      await payload.updateGlobal({
        slug: 'webapp-menu',
        data: {
          items: items,
        },
      })
      console.log('Added Automation to WebApp Menu.')
    } else {
      console.log('Automation menu item already exists.')
    }

    console.log('WebApp Menu Seed Completed.')
    process.exit(0)
  } catch (error) {
    console.error('Error seeding WebApp Menu:', error)
    process.exit(1)
  }
}

seed()
