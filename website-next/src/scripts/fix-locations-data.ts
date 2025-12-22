import { getPayload } from 'payload'
import config from '../../payload.config'

async function fixLocations() {
    const payload = await getPayload({ config })

    console.log('--- Fixing Locations Data ---')

    const allLocations = await payload.find({
        collection: 'locations',
        limit: 100,
        locale: 'all',
    })

    console.log(`Found ${allLocations.docs.length} locations. Updating...`)

    let order = 1;
    for (const loc of allLocations.docs) {
        console.log(`Updating ${loc.id} (${(loc.name as any)?.vi || (loc.name as any)?.en || loc.name})...`)

        const updateData: any = {}

        // Set default status if missing
        if (!(loc as any).status) {
            updateData.status = 'active'
        }

        // Set order if missing (or reset it to ensure sequence)
        updateData.order = order++;

        if (Object.keys(updateData).length > 0) {
            await payload.update({
                collection: 'locations',
                id: loc.id,
                data: updateData,
            })
            console.log(`  -> Set ${JSON.stringify(updateData)}`)
        } else {
            console.log(`  -> No changes needed.`)
        }
    }

    console.log('Locations data fixed.')
    process.exit(0)
}

fixLocations()
