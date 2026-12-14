import axios from 'axios'
import elastic from '../../database/connections/elastic.js'
import { buildPaginatedResponse } from '../../utils/pagination.js'

const USERS_INDEX = 'users'

const ElasticService = {
    async indexUser({ id, name, email }) {
        // Campo sensivel (password) NUNCA entra no indice
        const document = {
            id: Number(id),
            name,
            email
        }

        await elastic.put(`/${USERS_INDEX}/_doc/${document.id}`, document)
        return document
    },

    async deleteUser(id) {
        try {
            await elastic.delete(`/${USERS_INDEX}/_doc/${Number(id)}`)
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                return
            }
            throw error
        }
    },

    async searchUsers({ q, page, limit, offset }) {
        const trimmed = (q ?? '').trim()
        const query = trimmed
            ? {
                  multi_match: {
                      query: trimmed,
                      fields: ['name^2', 'email'],
                      fuzziness: 'AUTO'
                  }
              }
            : { match_all: {} }

        try {
            const { data } = await elastic.post(`/${USERS_INDEX}/_search`, {
                from: offset,
                size: limit,
                query
            })

            const total =
                typeof data.hits?.total === 'number'
                    ? data.hits.total
                    : (data.hits?.total?.value ?? 0)
            const hits = (data.hits?.hits ?? []).map((hit) => ({
                id: hit._source.id,
                name: hit._source.name,
                email: hit._source.email,
                picture: null
            }))

            return buildPaginatedResponse({
                page,
                limit,
                total,
                data: hits
            })
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                return buildPaginatedResponse({ page, limit, total: 0, data: [] })
            }
            throw error
        }
    }
}

export default ElasticService
