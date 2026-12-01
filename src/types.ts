// The topics a story can belong to.
// "as const" tells TypeScript this exact list will never change.
export const TOPICS = ['AI', 'Chips', 'Big Tech', 'Startups', 'Dev Tools', 'Policy'] as const

// Topic = 'AI' | 'Chips' | 'Big Tech' | ... (built automatically from the list above)
export type Topic = (typeof TOPICS)[number]

// What one news story looks like
export interface Story {
  id: string
  title: string
  summary: string
  topic: Topic
  source: string
  url: string
  publishedAt: string
  isTopStory?: boolean
  importance?: number
  hidden?: boolean
}

// One section of a weekly issue
export interface IssueSection {
  heading: string
  body: string
}

// An original article that a weekly issue is based on
export interface IssueSource {
  title: string
  url: string
  source: string
}

// What one weekly issue looks like
export interface Issue {
  id: string
  number: number
  title: string
  subtitle: string
  publishedAt: string
  readMinutes: number
  topics: Topic[]
  intro: string
  sections: IssueSection[]
  quote?: string
  takeaways: string[]
  sources?: IssueSource[]
  status?: 'draft' | 'published'
  emailSent?: boolean
}