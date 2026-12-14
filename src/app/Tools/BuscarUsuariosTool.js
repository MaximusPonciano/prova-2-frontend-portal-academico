import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import ElasticService from '../Services/ElasticService.js'

const DEFAULT_LIMIT = 10

export default createTool({
    name: 'buscar_usuarios',
    description:
        'Busca usuários cadastrados no Portal Acadêmico por nome ou e-mail usando Elasticsearch (com tolerância a erros de digitação). Use quando o usuário perguntar por um aluno específico ou buscar pessoas por trecho do nome/e-mail. NÃO use para listar cursos nem mensagens de chat.',
    input: {
        q: z.string().describe('Termo de busca (nome, sobrenome ou e-mail do usuário)'),
        limit: z
            .number()
            .int()
            .min(1)
            .max(50)
            .optional()
            .describe('Quantidade máxima de resultados retornados (padrão 10)')
    },
    handle: async ({ q, limit }) => {
        const safeLimit = limit ?? DEFAULT_LIMIT
        return ElasticService.searchUsers({
            q,
            page: 1,
            limit: safeLimit,
            offset: 0
        })
    }
})
