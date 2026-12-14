import AddressService from '../../../Services/AddressService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function ListMyAddressesController(request, response) {
    try {
        const addresses = await AddressService.listByUser(request.userId)
        return response.status(200).json(addresses)
    } catch (error) {
        return sendErrorResponse(response, error, 'ListMyAddressesController')
    }
}
