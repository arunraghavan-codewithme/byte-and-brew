import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import Logo from './Logo'
import { SearchIcon, MenuIcon, CloseIcon } from './icons'

const links = [
  { label: 'Today', to: '/' },
  { label: 'Weekly', to: '/weekly' },
  { label: 'Archive', to: '/archive' },
  { label: 'Ask the Brew', to: '/ask' },
  { label: 'About', to: '/about' },
]

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-sugar/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
        <Logo />

        {/* Desktop links */}
        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `font-medium transition ${isActive ? 'text-terracotta' : 'text-ink/80 hover:text-terracotta'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-6 lg:flex">
          <button aria-label="Search" className="transition hover:text-terracotta">
            <SearchIcon />
          </button>
          <Link to="/signin" className="font-medium transition hover:text-terracotta">Sign in</Link>
          <a href="/#subscribe" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-sugar transition hover:bg-terracotta">
            Subscribe
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          className="lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="border-t border-line bg-sugar px-5 pb-6 pt-2 lg:hidden">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block border-b border-line py-4 text-lg font-medium ${isActive ? 'text-terracotta' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="mt-6 flex flex-col gap-3">
            <Link to="/signin" onClick={() => setOpen(false)} className="rounded-full border border-ink py-3 text-center font-semibold">
              Sign in
            </Link>
            <a href="/#subscribe" onClick={() => setOpen(false)} className="rounded-full bg-ink py-3 text-center font-semibold text-sugar">
              Subscribe
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}