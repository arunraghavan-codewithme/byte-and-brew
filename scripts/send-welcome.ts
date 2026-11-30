import { createMailer, renderWelcomeEmail } from './lib/email'
import { getSubscribers, processUnsubscribes, unsubscribeUrl } from './lib/subscribers'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function main() {
  // Remove anyone who unsubscribed, then find people who haven't been welcomed yet
  await processUnsubscribes()
  const subscribers = await getSubscribers()

  const newcomers = []
  for (const subscriber of subscribers) {
    const snapshot = await subscriber.ref.get()
    if (!snapshot.get('welcomedAt')) newcomers.push(subscriber)
  }

  if (newcomers.length === 0) {
    console.log('👋 No new subscribers to welcome')
    return
  }

  const mailer = createMailer()
  let sent = 0

  for (const subscriber of newcomers) {
    const url = unsubscribeUrl(subscriber.unsubscribeToken)
    const { subject, html, text } = renderWelcomeEmail(url)
    try {
      await mailer.send(subscriber.email, subject, html, text, url)
      await subscriber.ref.update({ welcomedAt: new Date().toISOString() })
      sent++
    } catch (err) {
      console.warn(`⚠️  Could not welcome one subscriber: ${(err as Error).message}`)
    }
    await sleep(1000)
  }

  console.log(`👋 Sent ${sent} welcome email(s)`)
}

main().catch((err) => {
  console.error('❌ Welcome emails failed:', err)
  process.exit(1)
})