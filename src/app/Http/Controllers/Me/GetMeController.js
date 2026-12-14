import UserService from '../../../Services/UserService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function GetMeController(request, response) {
    try {
        const user = await UserService.findMe(request.userId)
        return response.status(200).json(user)
    } catch (error) {
        return sendErrorResponse(response, error, 'GetMeController')
    }
}
