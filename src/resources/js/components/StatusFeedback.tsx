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
            <div className="status-box" aria-busy="true">
                {loadingMessage}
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
        return <div className="status-box">{emptyMessage}</div>
    }

    return null
}
