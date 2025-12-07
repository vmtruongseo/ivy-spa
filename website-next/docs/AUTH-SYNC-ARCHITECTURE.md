# Authentication Synchronization Architecture

This document explains how authentication is synchronized between the **Next.js WebApp** (Frontend) and **PayloadCMS** (Backend/Admin).

## Overview

The system uses a **Unified Authentication Strategy**.
- **Single Source of Truth:** The `users` collection in PayloadCMS.
- **Frontend Auth:** Managed by **NextAuth.js (v5)**.
- **Backend Auth:** Managed by **PayloadCMS Native Auth**.

## Synchronization Mechanism

Synchronization is achieved through the `auth.ts` configuration, which acts as a bridge between NextAuth and Payload.

### 1. Login Flow (Credentials)

When a user logs in via the WebApp:
1. **NextAuth** receives the email/password.
2. **NextAuth** calls `payload.login()` (Local API) inside the `authorize` callback.
3. **Payload** verifies the credentials against the `users` collection (hashing/salting).
4. **Payload** returns a `user` object and a `token` (JWT).
5. **NextAuth** stores this `token` in its own JWT session as `payloadToken`.

**Code Reference (`auth.ts`):**
```typescript
authorize: async (credentials) => {
  const payload = await getPayloadClient()
  // 1. Verify against Payload
  const result = await payload.login({
    collection: 'users',
    data: { email, password },
  })
  // 2. Return user + token to NextAuth
  return { ...result.user, payloadToken: result.token }
}
```

### 2. Session Synchronization

To ensure the WebApp session stays in sync with the CMS (e.g., if a role changes):
1. The `session` callback in `auth.ts` runs on every session check.
2. It calls `payload.findByID()` to fetch the *latest* user data.
3. It updates the session object with the latest `roles`, `location`, and `preferences`.

**Code Reference (`auth.ts`):**
```typescript
async session({ session, token }) {
  // 1. Fetch fresh user data
  const user = await payload.findByID({ id: token.sub })
  
  // 2. Update session with fresh data
  session.user.roles = user.roles
  session.user.location = user.location
  
  return session
}
```

### 3. OAuth Synchronization (Google/Facebook)

When a user logs in via Social Auth:
1. **NextAuth** handles the provider handshake.
2. The `signIn` callback checks if the user exists in Payload.
3. **If New:** It calls `payload.create()` to create a user in the `users` collection.
4. **If Existing:** It links the provider info.

**Code Reference (`auth.ts`):**
```typescript
async signIn({ user, account }) {
  // Check if user exists in Payload
  const existingUsers = await payload.find({ where: { email: { equals: user.email } } })
  
  if (existingUsers.length === 0) {
    // Create user in Payload
    await payload.create({ collection: 'users', data: { ... } })
  }
  return true
}
```

## Common Questions

### Q: Does logging into the WebApp log me into the Admin Panel?
**A:** No, by default they are separate sessions.
- **WebApp:** Uses `next-auth.session-token` cookie.
- **Admin Panel:** Uses `payload-token` cookie.
- **Solution:** To achieve SSO, you would need to manually set the `payload-token` cookie on the client side after a successful NextAuth login, but this is generally not required for customers.

### Q: How do I use the Payload Token in the Frontend?
**A:** The `payloadToken` is available in the session.
```typescript
import { useSession } from "next-auth/react"

const { data: session } = useSession()
const token = session?.user?.payloadToken

// Use it in API calls
fetch('/api/some-protected-route', {
  headers: {
    Authorization: `JWT ${token}`
  }
})
```
