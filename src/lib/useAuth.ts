import { useEffect, useState } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { auth } from './firebase'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Firebase calls this whenever someone signs in or out.
    // It returns an "unsubscribe" function, which React calls when the page closes.
    return onAuthStateChanged(auth, async (signedInUser) => {
      setUser(signedInUser)
      if (signedInUser) {
        // The admin badge lives inside the user's login token
        const token = await signedInUser.getIdTokenResult()
        setIsAdmin(token.claims.admin === true)
      } else {
        setIsAdmin(false)
      }
      setLoading(false)
    })
  }, [])

  return { user, isAdmin, loading }
}