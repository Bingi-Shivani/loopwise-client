import { createContext, useContext, useEffect, useState } from 'react'
import { auth } from '../firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [mongoUser, setMongoUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)

      if (currentUser) {
        // Fetch user data from MongoDB
        try {
          const token = await currentUser.getIdToken()
          const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/me`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })
          const data = await res.json()
          setMongoUser(data.user)
        } catch (error) {
          console.log('Error fetching user:', error)
        }
      } else {
        setMongoUser(null)
      }

      setLoading(false)
    })
    return unsubscribe
  }, [])

  const logout = async () => {
    await signOut(auth)
    setMongoUser(null)
  }

  const getToken = async () => {
    if (user) {
      return await user.getIdToken()
    }
    return null
  }

  return (
    <AuthContext.Provider value={{ user, mongoUser, logout, loading, getToken }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}