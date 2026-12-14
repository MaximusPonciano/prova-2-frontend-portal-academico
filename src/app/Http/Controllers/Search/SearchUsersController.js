import ElasticService from '../../../Services/ElasticService.js'
import { parsePagination } from '../../../../utils/pagination.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function SearchUsersController(request, response) {
    const query = typeof request.query.q === 'string' ? request.query.q : ''
    const pagination = parsePagination(request.query)

    try {
        const result = await ElasticService.searchUsers({
            q: query,
            ...pagination
        })
        return response.status(200).json(result)
    } catch (error) {
        return sendErrorResponse(response, error, 'SearchUsersController')
    }
}
