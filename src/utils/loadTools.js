import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export default async function loadTools(toolsPath) {
    const files = await fs.readdir(toolsPath)
    const tools = []

    for (const file of files) {
        if (!file.endsWith('.js')) {
            continue
        }

        const toolFilePath = path.join(toolsPath, file)
        const toolModule = await import(pathToFileURL(toolFilePath).href)
        const definition = toolModule.default

        if (!definition?.name || typeof definition?.handle !== 'function') {
            continue
        }

        tools.push(definition)
    }

    return tools
}
