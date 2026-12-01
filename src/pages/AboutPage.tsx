import { Link } from 'react-router'

const LINKEDIN_URL = 'https://www.linkedin.com/in/arunraghavan05'
const GITHUB_URL = 'https://github.com/arunraghavan-codewithme/byte-and-brew'

const STEPS = [
  {
    icon: '📰',
    title: 'Collect',
    text: 'Three times a day, a little robot reads 8 trusted tech news sources like TechCrunch, The Verge, CNBC and MIT Technology Review.',
  },
  {
    icon: '🧹',
    title: 'Filter',
    text: 'It throws out the noise: coupon pages, shopping deals, social media posts, rumours and stories we already covered.',
  },
  {
    icon: '✍️',
    title: 'Summarise',
    text: 'Gemini AI rewrites each story into a calm, one-or-two sentence summary, and always links back to the original article.',
  },
  {
    icon: '☕',
    title: 'Serve',
    text: 'The best stories land on the homepage, the week’s biggest news becomes the Sunday Weekly, and you can ask the Brew anything.',
  },
]

const STACK = [
  'React',
  'TypeScript',
  'Tailwind CSS',
  'Vite',
  'Firebase',
  'Firestore',
  'Gemini AI',
  'GitHub Actions',
  'Vercel',
  'Nodemailer',
]

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 md:py-20">
      {/* Hello */}
      <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">About</p>
      <h1 className="mt-4 font-serif text-5xl leading-[1.05] md:text-7xl">
        Hi, I&apos;m <em className="text-terracotta">Arun</em> 👋
      </h1>

      <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink/85">
        <p>
          I&apos;m a software engineering student at Universiti Sains Malaysia (USM), and I built
          Byte &amp; Brew as a personal project to learn by actually shipping something real.
        </p>
        <p>
          Here&apos;s the honest story: I love keeping up with tech and AI, but every morning I&apos;d
          open ten tabs, scroll through endless headlines, and somehow my coffee would be cold before
          I knew what actually mattered. So I thought, what if a robot did the scrolling for me and
          served the news like a good cup of coffee? Short, warm, and ready in five minutes.
        </p>
        <p>
          That&apos;s Byte &amp; Brew. It&apos;s free, it runs itself, and I built every part of it
          step by step, from the design to the database to the AI. If you&apos;re reading this,
          thank you for stopping by ☕
        </p>
      </div>

      {/* Links */}
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-ink px-6 py-3 font-semibold text-sugar transition hover:bg-terracotta"
        >
          Say hi on LinkedIn ↗
        </a>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-line bg-white px-6 py-3 font-semibold transition hover:border-ink"
        >
          See the code on GitHub ↗
        </a>
      </div>

      {/* How it works */}
      <section className="mt-20">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">How it works</p>
        <h2 className="mt-3 font-serif text-4xl">From headline to your cup</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {STEPS.map((step, i) => (
            <div key={step.title} className="rounded-3xl border border-line bg-white p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-almond text-lg">
                  {step.icon}
                </span>
                <p className="text-sm font-semibold text-muted">Step {i + 1}</p>
              </div>
              <h3 className="mt-4 font-serif text-2xl">{step.title}</h3>
              <p className="mt-2 text-muted">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Honest AI note */}
      <section className="mt-16 rounded-[28px] bg-almond p-6 md:p-8">
        <h2 className="font-serif text-2xl">A quick, honest note about AI 🤖</h2>
        <p className="mt-3 text-ink/80">
          The summaries on Byte &amp; Brew are written by AI, and AI can make mistakes. That&apos;s
          why every story links to the original article, and Ask the Brew only answers from stories
          we&apos;ve actually covered. If something looks off, the source is always one click away.
        </p>
      </section>

      {/* Tech stack */}
      <section className="mt-16">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Built with</p>
        <h2 className="mt-3 font-serif text-4xl">100% free tools</h2>
        <p className="mt-3 text-muted">
          Every part of Byte &amp; Brew runs on free plans. Not a single cent spent.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {STACK.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="mt-20 rounded-[36px] bg-ink px-6 py-14 text-center text-sugar md:px-12">
        <h2 className="font-serif text-4xl md:text-5xl">Grab a cup with us?</h2>
        <p className="mx-auto mt-4 max-w-md text-sugar/75">
          Read today&apos;s news, get the Weekly every Sunday, or ask the Brew a question.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="rounded-full bg-sugar px-6 py-3 font-semibold text-ink transition hover:bg-almond"
          >
            Read today&apos;s Brew
          </Link>
          <a
            href="/#subscribe"
            className="rounded-full border border-sugar/30 px-6 py-3 font-semibold transition hover:border-sugar"
          >
            Subscribe free
          </a>
        </div>
      </section>
    </div>
  )
}