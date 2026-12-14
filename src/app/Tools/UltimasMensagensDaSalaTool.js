import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import MessageService from '../Services/MessageService.js'

const DEFAULT_LIMIT = 15

export default createTool({
    name: 'ultimas_mensagens_da_sala',
    description:
        'Retorna as mensagens mais recentes enviadas no chat de uma sala de curso específica (por courseId). Use quando o usuário pedir o histórico, resumo ou últimas conversas de um curso. NÃO use para listar cursos (use listar_cursos primeiro se não souber o courseId) nem para buscar usuários.',
    input: {
        courseId: z
            .number()
            .int()
            .positive()
            .describe('ID numérico do curso (sala de chat) a consultar'),
        limit: z
            .number()
            .int()
            .min(1)
            .max(50)
            .optional()
            .describe('Quantidade máxima de mensagens recentes (padrão 15)')
    },
    handle: async ({ courseId, limit }) => {
        const messages = await MessageService.listRecentByCourse(courseId, limit ?? DEFAULT_LIMIT)
        return {
            courseId,
            total: messages.length,
            messages
        }
    }
})
