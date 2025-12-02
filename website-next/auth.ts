import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import Google from "next-auth/providers/google"
import Facebook from "next-auth/providers/facebook"
import { getPayloadClient } from "@/lib/payload"
import crypto from 'crypto'

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Facebook({
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      authorize: async (credentials) => {
        try {
          const payload = await getPayloadClient()
          
          // Use payload.login to verify credentials
          const result = await payload.login({
            collection: 'users',
            data: {
              email: credentials.email as string,
              password: credentials.password as string,
            },
            depth: 1,
          })

          const user = result.user

          if (user) {
             // Map roles to slugs if they are objects, or keep as strings if they are IDs (though depth 1 should return objects)
             const roles = (user.roles || []).map((role: any) => {
                if (typeof role === 'string') return role;
                return role.slug || role.name || role.id;
             });

             return {
               id: user.id,
               email: user.email,
               name: user.name,
               roles: roles, // Pass mapped role slugs
               location: user.location, // Pass location/branch ID
               payloadToken: result.token,
             }
          }
          return null
        } catch (error) {
          return null
        }
      }
    })
  ],
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id
        // @ts-ignore
        token.payloadToken = user.payloadToken
      }
      return token
    },
    async signIn({ user, account, profile }) {
      if (account?.provider === 'credentials') return true

      try {
        const payload = await getPayloadClient()
        const { docs: existingUsers } = await payload.find({
          collection: 'users',
          where: {
            email: {
              equals: user.email,
            },
          },
        })

        if (existingUsers.length === 0) {
          // Create new user
          await payload.create({
            collection: 'users',
            data: {
              email: user.email!,
              name: user.name || '',
              password: crypto.randomBytes(32).toString('hex'), // Random password for OAuth users
              roles: ['customer'],
              provider: account?.provider,
              providerId: account?.providerAccountId,
            },
          })
        } else {
          // Update existing user provider info if missing
          const existingUser = existingUsers[0]
          if (!existingUser.provider) {
            await payload.update({
              collection: 'users',
              id: existingUser.id,
              data: {
                provider: account?.provider,
                providerId: account?.providerAccountId,
              },
            })
          }
        }
        return true
      } catch (error) {
        console.error('Error syncing user to Payload:', error)
        return false
      }
    },
    async session({ session, token }) {
      if (token.sub && session.user) {
        // Fetch latest user role from Payload
        try {
          // @ts-ignore
          if (token.payloadToken) {
            // @ts-ignore
            session.user.payloadToken = token.payloadToken
          }

          const payload = await getPayloadClient()
          const user = await payload.findByID({
            collection: 'users',
            id: token.sub, // Assuming token.sub matches Payload ID if we used credentials, or we need to look it up by email
          }).catch(() => null)

          // If not found by ID (e.g. OAuth first time), look up by email
          if (!user && session.user.email) {
             const { docs } = await payload.find({
               collection: 'users',
               where: { email: { equals: session.user.email } }
             })
             if (docs[0]) {
               const foundUser = docs[0];
               const roles = (foundUser.roles || []).map((role: any) => {
                  if (typeof role === 'string') return role;
                  return role.slug || role.name || role.id;
               });

               // @ts-ignore
               session.user.id = foundUser.id
               // @ts-ignore
               session.user.roles = roles
               // @ts-ignore
               session.user.role = roles.includes('admin') ? 'admin' : 'customer'
             }
          } else if (user) {
             const roles = (user.roles || []).map((role: any) => {
                if (typeof role === 'string') return role;
                return role.slug || role.name || role.id;
             });

             // @ts-ignore
             session.user.id = user.id
             // @ts-ignore
             session.user.roles = roles
             // @ts-ignore
             session.user.location = user.location
             // @ts-ignore
             session.user.preferences = user.preferences
             // @ts-ignore
             session.user.role = roles.includes('admin') ? 'admin' : 'customer'
          }
        } catch (e) {
          console.error('Session callback error:', e)
        }
      }
      return session
    }
  }
})
