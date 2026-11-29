import { useEffect } from 'react'
import { useLocation } from 'react-router'

// Jumps back to the top of the page whenever you change pages
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}