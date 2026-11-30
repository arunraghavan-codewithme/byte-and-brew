import { db } from './lib/firebase'
import { createMailer, renderIssueEmail } from './lib/email'
import { getSubscribers, processUnsubscribes, unsubscribeUrl } from './lib/subscribers'
import type { Issue } from '../src/types'

// How to use:
//   npx tsx scripts/send-weekly.ts --test you@example.com   → sends ONLY to you (safe for testing)
//   npx tsx scripts/send-weekly.ts                          → sends to ALL subscribers
const testIndex = process.argv.indexOf('--test')
const testEmail = testIndex !== -1 ? process.argv[testIndex + 1] : undefined

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function main() {
  // 1. Find the newest issue that hasn't been emailed yet
  const unsent = await db.collection('issues').where('emailSent', '==', false).get()
  if (unsent.empty) {
    console.log('No unsent issue found. Nothing to do.')
    return
  }
  const latest = unsent.docs.sort((a, b) => Number(b.get('number')) - Number(a.get('number')))[0]
  const issue = { id: latest.id, ...latest.data() } as Issue
  const mailer = createMailer()

  // 2. Test mode: send only to you, and don't mark the issue as sent
  if (testEmail) {
    const { subject, html, text } = renderIssueEmail(issue, unsubscribeUrl('0'.repeat(32)))
    await mailer.send(testEmail, subject, html, text)
    console.log(`🧪 Test email for Issue #${issue.number} sent to ${testEmail}`)
    return
  }

  // 3. Real send: remove anyone who unsubscribed, then email everyone else
  await processUnsubscribes()
  const subscribers = await getSubscribers()
  console.log(`📬 Sending Issue #${issue.number} to ${subscribers.length} subscriber(s)...`)

  let sent = 0
  let failed = 0
  for (const subscriber of subscribers) {
    const url = unsubscribeUrl(subscriber.unsubscribeToken)
    const { subject, html, text } = renderIssueEmail(issue, url)
    try {
      await mailer.send(subscriber.email, subject, html, text, url)
      sent++
    } catch (err) {
      failed++
      console.warn(`⚠️  Could not send to one subscriber: ${(err as Error).message}`)
    }
    await sleep(1000) // send slowly so Gmail doesn't think we're spamming
  }

  // 4. Mark the issue as sent so it's never emailed twice
  await latest.ref.update({ emailSent: true, sentCount: sent, sentAt: new Date().toISOString() })
  console.log(`✅ Sent ${sent}, failed ${failed}`)
}

main().catch((err) => {
  console.error('❌ Sending failed:', err)
  process.exit(1)
})