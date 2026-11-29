import type { Issue } from '../types'

// SAMPLE DATA for building the design.
// In Milestone 7 the AI writes a real issue every Sunday from the week's stories.
const weeksAgo = (w: number) => new Date(Date.now() - w * 7 * 24 * 60 * 60 * 1000).toISOString()

export const sampleIssues: Issue[] = [
  {
    id: 'issue-5',
    number: 5,
    title: 'The week AI got smaller (and faster)',
    subtitle:
      'Why compact models, power-hungry data centres and on-device AI were the stories that mattered this week.',
    publishedAt: weeksAgo(0),
    readMinutes: 6,
    topics: ['AI', 'Chips', 'Big Tech'],
    intro:
      'For years, the AI story was about scale: more data, more chips, bigger models. This week, the most interesting news came from the other direction. Teams are now competing on how small, fast and cheap they can make AI, and that changes who can use it.',
    sections: [
      {
        heading: 'Smaller models, bigger impact',
        body:
          'Several AI labs shifted their focus to compact models that answer quickly and cost a fraction to run. For everyday tasks like summarising, sorting and drafting, these models are now good enough, which makes AI features affordable for far more apps.',
      },
      {
        heading: 'The power problem behind AI chips',
        body:
          'Demand for AI chips is still climbing, but data centre builders say electricity is becoming the real bottleneck. Expect more stories about energy deals and efficiency as companies try to keep up.',
      },
      {
        heading: 'Your next phone wants to run AI offline',
        body:
          'Phone makers are betting that on-device AI will drive the next upgrade cycle. Running models directly on the phone means faster responses and keeps more of your data private.',
      },
    ],
    quote: 'The race is no longer just to build the biggest model. It is to build the most useful one.',
    takeaways: [
      'Smaller AI models are now good enough for most everyday tasks.',
      'Electricity, not just chips, is becoming a limit on AI growth.',
      'On-device AI promises faster responses and better privacy.',
    ],
  },
  {
    id: 'issue-4',
    number: 4,
    title: 'Coding assistants start doing the whole job',
    subtitle: 'AI dev tools are moving from autocomplete to agents that plan, edit and test code across your project.',
    publishedAt: weeksAgo(1),
    readMinutes: 5,
    topics: ['Dev Tools', 'AI'],
    intro:
      'Coding assistants used to suggest the next line. This week, the big shift was towards agents that take on a whole task: read the code, make a plan, change several files and run the tests.',
    sections: [
      {
        heading: 'From suggestions to tasks',
        body:
          'New tools let you describe a bug or feature in plain English and watch the assistant work through it step by step. The best ones show their plan first, so you stay in control.',
      },
      {
        heading: 'What it means for students',
        body:
          'Knowing how to review and guide AI-written code is becoming as important as writing it. Reading code carefully, writing good tests and explaining your decisions are skills worth practising.',
      },
    ],
    quote: 'The skill is shifting from typing code to directing and checking it.',
    takeaways: [
      'AI coding tools are evolving into multi-step agents.',
      'Good tools show their plan before changing your code.',
      'Code review and testing skills matter more than ever.',
    ],
  },
  {
    id: 'issue-3',
    number: 3,
    title: 'Who labels the robots?',
    subtitle: 'Regulators debate how AI-generated images and text should be marked, and what it means for builders.',
    publishedAt: weeksAgo(2),
    readMinutes: 5,
    topics: ['Policy', 'AI'],
    intro:
      'As AI-generated content becomes harder to spot, governments are discussing rules that would require it to be clearly labelled. This week, we look at what is being proposed.',
    sections: [
      {
        heading: 'The case for labels',
        body:
          'Supporters say labels help people judge what they see online and make it harder to spread fake images or quotes. Several proposals focus on images, video and audio first.',
      },
      {
        heading: 'The hard part: making it work',
        body:
          'Labels only help if they cannot be easily removed. Researchers are testing invisible watermarks, but none are perfect yet, and rules differ from country to country.',
      },
    ],
    takeaways: [
      'Labelling rules for AI content are being discussed in several countries.',
      'Watermarks are promising but can still be removed.',
      'Builders should plan for transparency features early.',
    ],
  },
  {
    id: 'issue-2',
    number: 2,
    title: 'Startups that win by going narrow',
    subtitle: "Why the most interesting AI startups this month aren't trying to do everything.",
    publishedAt: weeksAgo(3),
    readMinutes: 4,
    topics: ['Startups'],
    intro:
      'General AI assistants get the headlines, but many of the startups finding real customers are doing the opposite: picking one industry and solving one problem very well.',
    sections: [
      {
        heading: 'Depth beats breadth',
        body:
          'A tool built only for, say, legal documents or warehouse planning can learn the language and rules of that field, which makes it far more useful to the people who work there.',
      },
      {
        heading: 'A lesson for side projects',
        body:
          'The same idea works for your own projects. A small app that solves one problem for one group of people is easier to build, explain and get users for.',
      },
    ],
    takeaways: [
      'Specialised AI startups are winning customers in specific industries.',
      'Focusing on one problem makes a product easier to explain and sell.',
      'The same approach works for portfolio and side projects.',
    ],
  },
  {
    id: 'issue-1',
    number: 1,
    title: 'Welcome to Byte & Brew',
    subtitle: 'What this newsletter is, how the AI behind it works, and what to expect every Sunday.',
    publishedAt: weeksAgo(5),
    readMinutes: 3,
    topics: ['AI'],
    intro:
      'Welcome to the first issue. Byte & Brew is a calm way to keep up with tech and AI: short, clear summaries you can read with your morning coffee.',
    sections: [
      {
        heading: 'How it works',
        body:
          'Every morning, our system collects the latest tech stories and uses AI to summarise and sort them by topic. Every Sunday, it turns the week\u2019s biggest stories into one issue like this.',
      },
      {
        heading: 'What we promise',
        body:
          'No hype, no clickbait. Every summary links to the original source, so you can always read the full story from the people who reported it.',
      },
    ],
    takeaways: [
      'Daily AI-summarised tech news on the homepage.',
      'A weekly issue every Sunday.',
      'Every story links back to its original source.',
    ],
  },
]