import UserService from '../../../Services/UserService.js'
import { parsePagination } from '../../../../utils/pagination.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function ListUsersController(request, response) {
    const pagination = parsePagination(request.query)

    try {
        const result = await UserService.listPaginated(pagination)
        return response.status(200).json(result)
    } catch (error) {
        return sendErrorResponse(response, error, 'ListUsersController')
    }
}
