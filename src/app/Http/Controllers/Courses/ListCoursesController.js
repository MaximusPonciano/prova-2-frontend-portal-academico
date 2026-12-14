import CourseService from '../../../Services/CourseService.js'
import CacheService from '../../../Services/CacheService.js'
import { parsePagination } from '../../../../utils/pagination.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function ListCoursesController(request, response) {
    const pagination = parsePagination(request.query)

    try {
        const { data, cacheStatus } = await CacheService.getOrSetList({
            prefix: 'courses',
            page: pagination.page,
            limit: pagination.limit,
            fetcher: () => CourseService.listPaginated(pagination)
        })

        response.setHeader('X-Cache', cacheStatus)
        return response.status(200).json(data)
    } catch (error) {
        return sendErrorResponse(response, error, 'ListCoursesController')
    }
}
