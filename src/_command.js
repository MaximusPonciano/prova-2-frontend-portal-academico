import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import initApp from './bootstrap/app.js'
import loadCommands from './utils/loadCommands.js'

initApp()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const program = new Command()

program
    .name('command')
    .description('CLI do Portal Academico (Prova 2)')
    .version('1.0.0')

const commandsPath = path.join(__dirname, 'app', 'Commands')

await loadCommands(commandsPath, program)

await program.parseAsync(process.argv)
