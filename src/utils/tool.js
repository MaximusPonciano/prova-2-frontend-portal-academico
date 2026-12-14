export function createTool({ name, description, input = {}, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Tool precisa receber um name válido.')
    }

    if (!description || typeof description !== 'string') {
        throw new Error(`Tool ${name} precisa de uma description clara para orientar a IA.`)
    }

    if (typeof handle !== 'function') {
        throw new Error(`Tool ${name} precisa receber um handle(args) válido.`)
    }

    return { name, description, input, handle }
}
