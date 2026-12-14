import { useEffect, useState } from 'react'
import { hasAuthCookie } from '../api/cookie'

export function useAuthGuard(): boolean {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)

    useEffect(() => {
        const isLogged = hasAuthCookie()
        if (!isLogged) {
            window.location.href = '/login.html'
            return
        }
        setIsAuthenticated(true)
    }, [])

    return isAuthenticated
}
