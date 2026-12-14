import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const collectEventFiles = async (dirPath) => {
    const entries = await fs.readdir(dirPath, { withFileTypes: true })
    const filePaths = []

    for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name)
        if (entry.isDirectory()) {
            const nested = await collectEventFiles(fullPath)
            filePaths.push(...nested)
            continue
        }
        if (entry.name.endsWith('.js')) {
            filePaths.push(fullPath)
        }
    }

    return filePaths
}

export default async function loadEvents(eventsPath) {
    const files = await collectEventFiles(eventsPath)
    const events = {}

    for (const filePath of files) {
        const eventModule = await import(pathToFileURL(filePath).href)
        const definition = eventModule.default

        if (!definition?.name || typeof definition?.handle !== 'function') {
            continue
        }

        events[definition.name] = definition
    }

    return events
}
