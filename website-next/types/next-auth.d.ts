import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
  /**
   * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface Session {
    user: {
      /** The user's id. */
      id: string
      /** The user's roles. */
      roles: string[]
      /** The user's assigned location (branch). */
      location?: string | any
      /** Legacy role field */
      role?: string
    } & DefaultSession["user"]
  }

  interface User {
    roles?: string[]
    location?: string | any
  }
}
