export function createHttpError(status, message) {
    const error = new Error(message)
    error.status = status
    return error
}

export function sendErrorResponse(response, error, contextLabel) {
    const status = Number(error?.status)
    if (status >= 400 && status < 500) {
        return response.status(status).json({ error: error.message })
    }

    console.error(`Erro interno em ${contextLabel}:`, error)
    return response.status(500).json({ error: 'Erro interno no servidor' })
}
