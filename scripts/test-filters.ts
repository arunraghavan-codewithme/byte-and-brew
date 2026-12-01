import Parser from 'rss-parser'
import { FEEDS, FEED_USER_AGENT } from './lib/feeds'
import { isShoppingPost } from './lib/filters'

// Usage: npx tsx scripts/test-filters.ts
// Shows every headline the shopping filter blocks, so we can check it isn't blocking real news
const parser = new Parser({ timeout: 15_000, headers: { 'User-Agent': FEED_USER_AGENT } })

for (const feed of FEEDS) {
  try {
    const result = await parser.parseURL(feed.url)
    const blocked = result.items.filter((item) =>
      isShoppingPost(item.title ?? '', item.link ?? ''),
    )
    console.log(`\n📰 ${feed.source}: blocked ${blocked.length} of ${result.items.length}`)
    for (const item of blocked.slice(0, 8)) {
      console.log(`   🛍️ ${item.title}\n      ${item.link}`)
    }
  } catch (err) {
    console.log(`\n❌ ${feed.source}: ${(err as Error).message}`)
  }
}
