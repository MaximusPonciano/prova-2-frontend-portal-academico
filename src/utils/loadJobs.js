import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export default async function loadJobs(jobsPath) {
    const files = await fs.readdir(jobsPath)
    const jobs = {}

    for (const file of files) {
        if (!file.endsWith('.js')) {
            continue
        }

        const jobFilePath = path.join(jobsPath, file)
        const jobModule = await import(pathToFileURL(jobFilePath).href)
        const definition = jobModule.default

        if (!definition?.name || typeof definition?.handle !== 'function') {
            continue
        }

        jobs[definition.name] = definition.handle
    }

    return jobs
}
