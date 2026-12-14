import UserService from '../../../Services/UserService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function GetMyPictureController(request, response) {
    try {
        const { filePath, contentType } = await UserService.getMyPicture(request.userId)
        return response.status(200).type(contentType).sendFile(filePath)
    } catch (error) {
        return sendErrorResponse(response, error, 'GetMyPictureController')
    }
}
