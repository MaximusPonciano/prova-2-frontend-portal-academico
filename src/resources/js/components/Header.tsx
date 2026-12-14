import { clearAuthCookie } from '../api/cookie'

type NavKey =
    'users' | 'profile' | 'picture' | 'addresses' | 'courses' | 'enrollments' | 'search' | 'chat'

type HeaderProps = {
    activePage: NavKey
}

type NavItem = {
    key: NavKey
    label: string
    href: string
}

const NAV_ITEMS: NavItem[] = [
    { key: 'users', label: 'Diretório', href: '/users.html' },
    { key: 'profile', label: 'Perfil', href: '/profile.html' },
    { key: 'picture', label: 'Foto', href: '/picture.html' },
    { key: 'addresses', label: 'Endereços', href: '/addresses.html' },
    { key: 'courses', label: 'Cursos', href: '/courses.html' },
    { key: 'enrollments', label: 'Matrícula', href: '/enrollments.html' },
    { key: 'search', label: 'Busca', href: '/search.html' },
    { key: 'chat', label: 'Chat', href: '/chat.html' }
]

export function Header({ activePage }: HeaderProps) {
    const handleLogout = () => {
        clearAuthCookie()
        window.location.href = '/login.html'
    }

    return (
        <header className="site-header">
            <div className="site-header__inner">
                <a className="site-header__brand" href="/users.html">
                    <span className="site-header__mark" aria-hidden="true" />
                    <span>Portal Acadêmico</span>
                </a>

                <nav className="site-nav" aria-label="Navegação principal">
                    {NAV_ITEMS.map((item) => {
                        const isActive = item.key === activePage
                        const linkClass = isActive
                            ? 'site-nav__link site-nav__link--active'
                            : 'site-nav__link'
                        return (
                            <a
                                key={item.key}
                                href={item.href}
                                className={linkClass}
                                aria-current={isActive ? 'page' : undefined}
                            >
                                {item.label}
                            </a>
                        )
                    })}
                </nav>

                <button type="button" className="btn btn-sm" onClick={handleLogout}>
                    Sair
                </button>
            </div>
        </header>
    )
}
