import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import type { User } from 'firebase/auth'
import Logo from './Logo'
import { SearchIcon, MenuIcon, CloseIcon } from './icons'
import { useUserData } from '../lib/userData'

const links = [
  { label: 'Today', to: '/' },
  { label: 'Weekly', to: '/weekly' },
  { label: 'Archive', to: '/archive' },
  { label: 'Ask the Brew', to: '/ask' },
  { label: 'About', to: '/about' },
]

// Google photo, or the first letter of their name if there's no photo
function Avatar({ user }: { user: User }) {
  const initial = (user.displayName ?? user.email ?? '?').charAt(0).toUpperCase()
  return user.photoURL ? (
    <img
      src={user.photoURL}
      alt=""
      referrerPolicy="no-referrer"
      className="h-8 w-8 rounded-full border border-line object-cover"
    />
  ) : (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-almond text-sm font-semibold">
      {initial}
    </span>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const { user, loading } = useUserData()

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
          {!loading &&
            (user ? (
              <NavLink
                to="/me"
                className={({ isActive }) =>
                  `flex items-center gap-2 font-medium transition ${isActive ? 'text-terracotta' : 'hover:text-terracotta'}`
                }
              >
                <Avatar user={user} />
                My Brew
              </NavLink>
            ) : (
              <Link to="/signin" className="font-medium transition hover:text-terracotta">
                Sign in
              </Link>
            ))}
          <a href="/#subscribe" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-sugar transition hover:bg-terracotta">
            Subscribe
          </a>
        </div>

        {/* Mobile: avatar + menu button */}
        <div className="flex items-center gap-4 lg:hidden">
          {!loading && user && (
            <Link to="/me" aria-label="My Brew" onClick={() => setOpen(false)}>
              <Avatar user={user} />
            </Link>
          )}
          <button
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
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
            {user ? (
              <Link to="/me" onClick={() => setOpen(false)} className="rounded-full border border-ink py-3 text-center font-semibold">
                ☕ My Brew
              </Link>
            ) : (
              <Link to="/signin" onClick={() => setOpen(false)} className="rounded-full border border-ink py-3 text-center font-semibold">
                Sign in
              </Link>
            )}
            <a href="/#subscribe" onClick={() => setOpen(false)} className="rounded-full bg-ink py-3 text-center font-semibold text-sugar">
              Subscribe
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}