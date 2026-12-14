import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import CourseService from '../Services/CourseService.js'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20

export default createTool({
    name: 'listar_cursos',
    description:
        'Lista os cursos disponíveis no Portal Acadêmico com ID, nome, professor e descrição. Use quando o usuário perguntar quais cursos existem, quem é o professor de um curso ou qual o ID de uma sala de curso. NÃO use para buscar alunos nem ler mensagens do chat.',
    input: {
        page: z
            .number()
            .int()
            .min(1)
            .optional()
            .describe('Número da página a consultar (padrão 1)'),
        limit: z
            .number()
            .int()
            .min(1)
            .max(50)
            .optional()
            .describe('Quantidade de cursos por página (padrão 20)')
    },
    handle: async ({ page, limit }) => {
        const safePage = page ?? DEFAULT_PAGE
        const safeLimit = limit ?? DEFAULT_LIMIT
        return CourseService.listPaginated({
            page: safePage,
            limit: safeLimit,
            offset: (safePage - 1) * safeLimit
        })
    }
})
