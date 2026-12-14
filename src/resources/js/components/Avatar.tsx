type AvatarProps = {
    name: string
    size?: 'sm' | 'lg'
}

const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) {
        return '?'
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase()
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function Avatar({ name, size = 'sm' }: AvatarProps) {
    const initials = getInitials(name)
    const className = size === 'lg' ? 'avatar avatar--lg' : 'avatar'

    return (
        <span className={className} aria-hidden="true">
            {initials}
        </span>
    )
}
