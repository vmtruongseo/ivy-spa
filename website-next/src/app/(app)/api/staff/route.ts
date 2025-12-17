import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { NextResponse } from 'next/server'

export const GET = async () => {
    const payload = await getPayload({
        config: configPromise,
    })

    try {
        const users = await payload.find({
            collection: 'users',
            where: {
                roles: {
                    in: ['admin', 'manager', 'staff'],
                },
            },
            limit: 100,
            depth: 0,
        })

        const staffMembers = users.docs.map((user) => ({
            id: user.id,
            name: user.name || user.email,
        }))

        return NextResponse.json({ docs: staffMembers })
    } catch (error) {
        console.error('Error fetching staff:', error)
        return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 })
    }
}
