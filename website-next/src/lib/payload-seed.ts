import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

dotenv.config({ path: path.resolve(dirname, '../../.env') })

import { getPayload } from 'payload'
// @ts-ignore
import config from '../../payload.seed.config'

export const getPayloadSeedClient = async () => {
    return getPayload({ config })
}
