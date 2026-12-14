import { useState } from 'react'
import type { ReactNode } from 'react'
import { clearAuthCookie } from '../api/cookie'
import {
    BookOpenIcon,
    CameraIcon,
    CheckSquareIcon,
    CloseIcon,
    LogOutIcon,
    MapPinIcon,
    MenuIcon,
    MessageSquareIcon,
    SearchIcon,
    UserIcon,
    UsersIcon
} from './Icons'

type NavKey =
    'users' | 'profile' | 'picture' | 'addresses' | 'courses' | 'enrollments' | 'search' | 'chat'

type HeaderProps = {
    activePage: NavKey
    children?: ReactNode
}

type NavItem = {
    key: NavKey
    label: string
    href: string
    icon: ReactNode
}

type NavGroup = {
    title: string
    items: NavItem[]
}

const NAV_GROUPS: NavGroup[] = [
    {
        title: 'Acadêmico',
        items: [
            { key: 'users', label: 'Diretório', href: '/users.html', icon: <UsersIcon /> },
            { key: 'courses', label: 'Cursos', href: '/courses.html', icon: <BookOpenIcon /> },
            { key: 'search', label: 'Busca', href: '/search.html', icon: <SearchIcon /> }
        ]
    },
    {
        title: 'Minha Conta',
        items: [
            { key: 'profile', label: 'Meu Perfil', href: '/profile.html', icon: <UserIcon /> },
            { key: 'picture', label: 'Minha Foto', href: '/picture.html', icon: <CameraIcon /> },
            {
                key: 'addresses',
                label: 'Endereços',
                href: '/addresses.html',
                icon: <MapPinIcon />
            },
            {
                key: 'enrollments',
                label: 'Matrícula',
                href: '/enrollments.html',
                icon: <CheckSquareIcon />
            }
        ]
    },
    {
        title: 'Comunicação',
        items: [
            {
                key: 'chat',
                label: 'Chat da Sala',
                href: '/chat.html',
                icon: <MessageSquareIcon />
            }
        ]
    }
]

export function Header({ activePage, children }: HeaderProps) {
    const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false)

    const handleLogout = () => {
        clearAuthCookie()
        window.location.href = '/login.html'
    }

    const handleOpenMenu = () => {
        setIsMobileOpen(true)
    }

    const handleCloseMenu = () => {
        setIsMobileOpen(false)
    }

    const sidebarClass = isMobileOpen ? 'app-sidebar app-sidebar--open' : 'app-sidebar'
    const backdropClass = isMobileOpen
        ? 'sidebar-backdrop sidebar-backdrop--visible'
        : 'sidebar-backdrop'

    return (
        <div className="app-shell">
            <div className={backdropClass} onClick={handleCloseMenu} aria-hidden="true" />

            <aside className={sidebarClass} aria-label="Menu lateral">
                <div className="app-sidebar__header">
                    <a className="brand-mark" href="/users.html">
                        <span className="brand-mark__badge" aria-hidden="true">
                            PA
                        </span>
                        <span>Portal Acadêmico</span>
                    </a>
                    <button
                        type="button"
                        className="sidebar-close-btn"
                        onClick={handleCloseMenu}
                        aria-label="Fechar menu"
                    >
                        <CloseIcon size={16} />
                    </button>
                </div>

                <nav className="app-sidebar__nav" aria-label="Navegação principal">
                    {NAV_GROUPS.map((group) => (
                        <div key={group.title}>
                            <div className="nav-group__label">{group.title}</div>
                            <div className="nav-group__list">
                                {group.items.map((item) => {
                                    const isActive = item.key === activePage
                                    const itemClass = isActive
                                        ? 'nav-item nav-item--active'
                                        : 'nav-item'
                                    return (
                                        <a
                                            key={item.key}
                                            href={item.href}
                                            className={itemClass}
                                            aria-current={isActive ? 'page' : undefined}
                                        >
                                            {item.icon}
                                            <span>{item.label}</span>
                                        </a>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                <div className="app-sidebar__footer">
                    <button type="button" className="nav-logout" onClick={handleLogout}>
                        <LogOutIcon />
                        <span>Sair da conta</span>
                    </button>
                </div>
            </aside>

            <div className="app-main">
                <header className="mobile-topbar">
                    <a className="brand-mark" href="/users.html">
                        <span className="brand-mark__badge" aria-hidden="true">
                            PA
                        </span>
                        <span>Portal Acadêmico</span>
                    </a>
                    <button
                        type="button"
                        className="btn btn-sm"
                        onClick={handleOpenMenu}
                        aria-label="Abrir menu"
                    >
                        <MenuIcon size={16} />
                        <span>Menu</span>
                    </button>
                </header>

                {children}
            </div>
        </div>
    )
}
