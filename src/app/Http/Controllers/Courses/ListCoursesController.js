import CourseService from '../../../Services/CourseService.js'
import { parsePagination } from '../../../../utils/pagination.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function ListCoursesController(request, response) {
    const pagination = parsePagination(request.query)

    try {
        const result = await CourseService.listPaginated(pagination)
        return response.status(200).json(result)
    } catch (error) {
        return sendErrorResponse(response, error, 'ListCoursesController')
    }
}
