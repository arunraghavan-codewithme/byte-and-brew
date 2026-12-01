// All the news sites the robot reads. Add or remove sites here.
export type Feed = { source: string; url: string }

export const FEEDS: Feed[] = [
  { source: 'TechCrunch', url: 'https://techcrunch.com/feed/' },
  { source: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' },
  { source: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/technology-lab' },
  { source: 'MIT Technology Review', url: 'https://www.technologyreview.com/feed/' },
  { source: 'Hacker News', url: 'https://hnrss.org/frontpage?points=100' },
  // Business-tech news: CEO changes, earnings, big company moves
  { source: 'CNBC', url: 'https://www.cnbc.com/id/19854910/device/rss/rss.html' },
  // Wired's Business and AI sections (the main Wired feed is mostly coupon pages)
  { source: 'Wired', url: 'https://www.wired.com/feed/category/business/latest/rss' },
  { source: 'Wired', url: 'https://www.wired.com/feed/tag/ai/latest/rss' },
]

export const FEED_USER_AGENT = 'ByteAndBrewBot/1.0 (+https://byte-and-brew.web.app)'