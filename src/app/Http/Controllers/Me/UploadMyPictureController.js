import UserService from '../../../Services/UserService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function UploadMyPictureController(request, response) {
    const uploadedFile = request.files?.picture ?? request.files?.file

    try {
        const updatedUser = await UserService.updateMyPicture(request.userId, uploadedFile)
        return response.status(200).json(updatedUser)
    } catch (error) {
        return sendErrorResponse(response, error, 'UploadMyPictureController')
    }
}
