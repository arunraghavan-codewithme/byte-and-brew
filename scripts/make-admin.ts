import { getAuth } from 'firebase-admin/auth'
import './lib/firebase' // logs in to Firebase as admin

// Usage: npx tsx scripts/make-admin.ts you@example.com
const email = process.argv[2]
if (!email) {
  console.error('Usage: npx tsx scripts/make-admin.ts you@example.com')
  process.exit(1)
}

const auth = getAuth()
const user = await auth.getUserByEmail(email)
await auth.setCustomUserClaims(user.uid, { admin: true })

console.log(`✅ ${email} is now an admin. Sign out and sign in again to use the dashboard.`)