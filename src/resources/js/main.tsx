import { hasAuthCookie } from './api/cookie'

const targetUrl = hasAuthCookie() ? '/users.html' : '/login.html'
window.location.replace(targetUrl)
