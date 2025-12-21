import { getPayloadSeedClient } from '../lib/payload-seed'

console.log('--- Debug Seed Start ---')

async function run() {
    try {
        console.log('Initializing Payload...')
        // Add a timeout to fail fast if it hangs
        const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Initialization Timeout')), 10000))

        const payloadPromise = getPayloadSeedClient()
        const payload = await Promise.race([payloadPromise, timeout]) as any

        console.log('Payload initialized!')

        console.log('Testing DB connection by counting users (should be 0 or more)...')
        // Using a collection that definitely exists and has no side effects
        const result = await payload.find({ collection: 'users', limit: 1 })
        console.log('Users found:', result.totalDocs)

        console.log('--- Debug Seed Success ---')
        process.exit(0)
    } catch (err) {
        console.error('--- Debug Seed Error ---', err)
        process.exit(1)
    }
}

run()
