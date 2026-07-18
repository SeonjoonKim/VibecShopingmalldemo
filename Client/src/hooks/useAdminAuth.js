import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUser } from '../utils/auth'

export function useAdminAuth() {
  const navigate = useNavigate()
  const user = getUser()
  const isAdmin = user?.user_type === 'admin'

  useEffect(() => {
    if (!isAdmin) {
      navigate('/', { replace: true })
    }
  }, [isAdmin, navigate])

  return { user, isAdmin }
}
