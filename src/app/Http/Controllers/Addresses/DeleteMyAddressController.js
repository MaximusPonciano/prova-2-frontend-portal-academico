import AddressService from '../../../Services/AddressService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function DeleteMyAddressController(request, response) {
    const addressId = Number(request.params.id)
    if (!Number.isInteger(addressId) || addressId <= 0) {
        return response.status(400).json({ error: 'ID de endereço inválido' })
    }

    try {
        await AddressService.removeForUser(request.userId, addressId)
        return response.status(204).send()
    } catch (error) {
        return sendErrorResponse(response, error, 'DeleteMyAddressController')
    }
}
