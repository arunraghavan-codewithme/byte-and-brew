import { readFileSync, existsSync } from 'node:fs'
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

// On your laptop, secrets come from .env.local. On GitHub, they come from repository secrets.
if (existsSync('.env.local')) process.loadEnvFile('.env.local')

function loadServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  if (existsSync('service-account.json')) return JSON.parse(readFileSync('service-account.json', 'utf8'))
  throw new Error('No Firebase credentials found (FIREBASE_SERVICE_ACCOUNT or service-account.json)')
}

// Only log in once, even if several files import this
if (getApps().length === 0) {
  initializeApp({ credential: cert(loadServiceAccount()) })
}

export const db = getFirestore()