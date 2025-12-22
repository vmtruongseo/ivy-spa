import { getPayload } from 'payload'
import config from '../../payload.config'

async function debugLocations() {
    const payload = await getPayload({ config })

    console.log('--- Debugging Locations Query ---')

    // 1. Fetch ALL locations to see what's in DB
    const allLocations = await payload.find({
        collection: 'locations',
        limit: 100,
        locale: 'all',
    })
    console.log(`Total Locations Found: ${allLocations.docs.length}`)
    allLocations.docs.forEach(l => {
        console.log(`- ID: ${l.id}, Name: ${JSON.stringify(l.name)}, Type: '${l.type}'`)
    })

    // 2. Run the exact query from ContactPage
    console.log('\n--- Running Contact Page Query ---')
    try {
        const contactPageQuery = await payload.find({
            collection: 'locations',
            where: {
                type: {
                    equals: 'physical',
                },
            },
            sort: 'order',
            locale: 'all',
        });
        console.log(`Query Result Count: ${contactPageQuery.docs.length}`)
    } catch (e) {
        console.error("Query Failed:", e)
    }

    process.exit(0)
}

debugLocations()
