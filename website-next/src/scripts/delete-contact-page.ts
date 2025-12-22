import { getPayload } from 'payload'
import config from '../../payload.config'

async function deleteContactPage() {
    const payload = await getPayload({ config })

    console.log('--- Deleting Contact Page ---')

    const { docs } = await payload.find({
        collection: 'pages',
        where: {
            slug: {
                equals: 'contact',
            },
        },
    })

    if (docs.length > 0) {
        const page = docs[0];
        console.log(`Deleting page: ${page.title} (${page.id})`)
        await payload.delete({
            collection: 'pages',
            id: page.id,
        })
        console.log('Page deleted. Frontend will now use fallback components.')
    } else {
        console.log('Contact page not found.')
    }

    process.exit(0)
}

deleteContactPage()
