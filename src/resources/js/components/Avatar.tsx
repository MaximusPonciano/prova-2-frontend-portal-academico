type AvatarProps = {
    name: string
    size?: 'sm' | 'lg'
}

const TONE_COUNT = 5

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

const getToneIndex = (name: string): number => {
    let hash = 0
    for (let i = 0; i < name.length; i += 1) {
        hash = (hash + name.charCodeAt(i)) % TONE_COUNT
    }
    return hash
}

export function Avatar({ name, size = 'sm' }: AvatarProps) {
    const initials = getInitials(name)
    const toneIndex = getToneIndex(name)
    const sizeClass = size === 'lg' ? 'avatar--lg' : ''

    return (
        <span className={`avatar ${sizeClass} avatar--tone-${toneIndex}`} aria-hidden="true">
            {initials}
        </span>
    )
}
