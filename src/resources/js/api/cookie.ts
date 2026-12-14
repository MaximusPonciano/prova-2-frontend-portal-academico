const AUTH_COOKIE_NAME = 'auth_token'
const DEFAULT_MAX_AGE_SECONDS = 86400

export const setAuthCookie = (token: string, maxAgeSeconds = DEFAULT_MAX_AGE_SECONDS): void => {
    document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=${maxAgeSeconds}; SameSite=Strict`
}

export const clearAuthCookie = (): void => {
    document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Strict`
}

export const hasAuthCookie = (): boolean => {
    const cookies = document.cookie.split(';').map((entry) => entry.trim())
    return cookies.some(
        (entry) =>
            entry.startsWith(`${AUTH_COOKIE_NAME}=`) && entry.length > AUTH_COOKIE_NAME.length + 1
    )
}
