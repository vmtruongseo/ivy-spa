import { getPayload } from 'payload'
import config from '../../payload.config'

async function debugContactPage() {
    const payload = await getPayload({ config })

    console.log('--- Debugging Contact Page Content ---')

    const { docs } = await payload.find({
        collection: 'pages',
        where: {
            slug: {
                equals: 'contact',
            },
        },
        locale: 'vi',
    })

    if (docs.length > 0) {
        console.log('Found Contact Page:')
        const page = docs[0];
        console.log(`ID: ${page.id}`)
        console.log(`Title: ${page.title}`)
        console.log('Layout Blocks:')
        if (page.layout) {
            page.layout.forEach((block: any, index: number) => {
                console.log(`  ${index}. Type: ${block.blockType}`)
                // Log specific details if it's a contact-related block
                if (block.blockType === 'contact' || block.blockType === 'locations') {
                    console.log('     -> Data:', JSON.stringify(block, null, 2))
                }
            })
        } else {
            console.log('  No layout/blocks found.')
        }
    } else {
        console.log('Contact Page (slug: contact) NOT found. Using fallback hardcoded components.')
    }

    process.exit(0)
}

debugContactPage()
