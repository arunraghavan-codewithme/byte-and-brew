import type { Story } from '../types'

// SAMPLE DATA for building the design.
// In Milestone 6 this is replaced by real news collected and summarised by AI.
const hoursAgo = (h: number) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString()

export const sampleStories: Story[] = [
  {
    id: '1',
    title: 'AI labs shift focus from bigger models to cheaper, faster ones',
    summary:
      'Instead of only chasing size, more teams are now competing on cost and speed, building smaller models that run quickly and are cheap enough for everyday apps.',
    topic: 'AI',
    source: 'Sample source',
    url: 'https://example.com',
    publishedAt: hoursAgo(1),
    isTopStory: true,
  },
  {
    id: '2',
    title: 'Demand for AI chips keeps data centre builders racing for power',
    summary:
      'Companies building data centres say electricity, not just chips, is becoming the biggest limit on how fast they can grow.',
    topic: 'Chips',
    source: 'Sample source',
    url: 'https://example.com',
    publishedAt: hoursAgo(2),
  },
  {
    id: '3',
    title: 'Phone makers bet on on-device AI to win the next upgrade cycle',
    summary:
      'New phones are being marketed around AI features that run directly on the device, promising faster responses and better privacy.',
    topic: 'Big Tech',
    source: 'Sample source',
    url: 'https://example.com',
    publishedAt: hoursAgo(3),
  },
  {
    id: '4',
    title: 'Small AI startups find an edge by focusing on one industry',
    summary:
      'Rather than building general assistants, a growing number of startups are winning customers by specialising in fields like law, health or logistics.',
    topic: 'Startups',
    source: 'Sample source',
    url: 'https://example.com',
    publishedAt: hoursAgo(5),
  },
  {
    id: '5',
    title: 'Coding assistants move from autocomplete to multi-step agents',
    summary:
      'Developer tools are shifting from suggesting the next line to planning and carrying out whole tasks, like fixing a bug across several files.',
    topic: 'Dev Tools',
    source: 'Sample source',
    url: 'https://example.com',
    publishedAt: hoursAgo(6),
  },
  {
    id: '6',
    title: 'Governments weigh new transparency rules for AI-generated content',
    summary:
      'Several regulators are discussing rules that would require AI-generated images and text to be clearly labelled.',
    topic: 'Policy',
    source: 'Sample source',
    url: 'https://example.com',
    publishedAt: hoursAgo(8),
  },
  {
    id: '7',
    title: 'Researchers test new ways to check if AI answers can be trusted',
    summary:
      'New methods aim to measure how often AI systems give confident but wrong answers, a key problem for using them in serious work.',
    topic: 'AI',
    source: 'Sample source',
    url: 'https://example.com',
    publishedAt: hoursAgo(10),
  },
  {
    id: '8',
    title: 'Laptop chips now ship with dedicated AI engines as standard',
    summary:
      'Most new laptop processors include a separate unit built just for AI tasks, letting features like live captions run without draining the battery.',
    topic: 'Chips',
    source: 'Sample source',
    url: 'https://example.com',
    publishedAt: hoursAgo(14),
  },
  {
    id: '9',
    title: 'Open-source tools make it easier to run AI models on your own PC',
    summary:
      'Free tools now let developers download and run language models locally with a single command, no cloud account needed.',
    topic: 'Dev Tools',
    source: 'Sample source',
    url: 'https://example.com',
    publishedAt: hoursAgo(20),
  },
]