import { Link } from 'react-router'
import Logo from './Logo'

const columns = [
  {
    title: 'Read',
    links: [
      { label: 'Today', to: '/' },
      { label: 'Weekly issue', to: '/weekly' },
      { label: 'Archive', to: '/archive' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'Ask the Brew', to: '/ask' },
      { label: 'About', to: '/about' },
    ],
  },
  {
    title: 'Follow',
    links: [
      { label: 'GitHub', to: 'https://github.com/arunraghavan-codewithme/byte-and-brew' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="bg-almond">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-16 md:px-10">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between">
          <div className="max-w-sm space-y-4">
            <Logo />
            <p className="text-muted">
              Your daily cup of tech &amp; AI news, summarised by AI and served fresh every morning.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:gap-20">
            {columns.map((col) => (
              <div key={col.title} className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest">{col.title}</p>
                {col.links.map((link) =>
                  link.to.startsWith('http') ? (
                    <a key={link.label} href={link.to} target="_blank" rel="noreferrer" className="block text-sm text-muted transition hover:text-terracotta">
                      {link.label}
                    </a>
                  ) : (
                    <Link key={link.label} to={link.to} className="block text-sm text-muted transition hover:text-terracotta">
                      {link.label}
                    </Link>
                  ),
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Byte &amp; Brew. Built with React, Firebase &amp; Gemini.</p>
          <p>Privacy · Terms · Unsubscribe</p>
        </div>
      </div>
    </footer>
  )
}