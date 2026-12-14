type StatusFeedbackProps = {
    isLoading: boolean
    error: string
    isEmpty?: boolean
    emptyMessage?: string
    loadingMessage?: string
}

export function StatusFeedback({
    isLoading,
    error,
    isEmpty = false,
    emptyMessage = 'Nenhum registro encontrado.',
    loadingMessage = 'Carregando dados...'
}: StatusFeedbackProps) {
    if (isLoading) {
        return (
            <div className="skeleton-card" aria-busy="true" aria-label={loadingMessage}>
                <div className="skeleton-line skeleton-line--title" />
                <div className="skeleton-line" />
                <div className="skeleton-line skeleton-line--short" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="alert alert--error" role="alert">
                {error}
            </div>
        )
    }

    if (isEmpty) {
        return <div className="empty-state">{emptyMessage}</div>
    }

    return null
}
