// src/hooks/useAuth.js
import { useState, useEffect } from 'react'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (typeof window === 'undefined') return

    import('netlify-identity-widget').then(({ default: netlifyIdentity }) => {
      netlifyIdentity.init({ logo: false })

      const currentUser = netlifyIdentity.currentUser()
      if (currentUser) setUser(currentUser)
      setLoading(false)

      netlifyIdentity.on('login', u => { setUser(u); netlifyIdentity.close() })
      netlifyIdentity.on('logout', () => setUser(null))
    })
  }, [])

  const login = () => import('netlify-identity-widget').then(({ default: ni }) => ni.open('login'))
  const logout = () => import('netlify-identity-widget').then(({ default: ni }) => ni.logout())
  const token = user?.token?.access_token || null

  return { user, loading, login, logout, token }
}
