import { getPayload } from 'payload'
import config from '../../payload.config'

async function debugHomePage() {
    const payload = await getPayload({ config })

    try {
        const homePage = await payload.findGlobal({
            slug: 'home-page',
            locale: 'all',
            depth: 0,
        })
        console.log('Home Page Data:', JSON.stringify(homePage, null, 2))

        // Check Social Proof specifically
        if (homePage.socialProof) {
            console.log('Social Proof:', JSON.stringify(homePage.socialProof, null, 2))
        } else {
            console.log('Social Proof is MISSING or EMPTY')
        }

        process.exit(0)
    } catch (error) {
        console.error('Error reading home page:', error)
        process.exit(1)
    }
}

debugHomePage()
