import UserService from '../../../Services/UserService.js'
import CacheService from '../../../Services/CacheService.js'
import { parsePagination } from '../../../../utils/pagination.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function ListUsersController(request, response) {
    const pagination = parsePagination(request.query)

    try {
        const { data, cacheStatus } = await CacheService.getOrSetList({
            prefix: 'users',
            page: pagination.page,
            limit: pagination.limit,
            fetcher: () => UserService.listPaginated(pagination)
        })

        response.setHeader('X-Cache', cacheStatus)
        return response.status(200).json(data)
    } catch (error) {
        return sendErrorResponse(response, error, 'ListUsersController')
    }
}
