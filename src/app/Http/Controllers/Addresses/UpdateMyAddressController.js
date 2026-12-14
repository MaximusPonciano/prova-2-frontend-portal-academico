import { z } from 'zod'
import AddressService from '../../../Services/AddressService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

const updateAddressSchema = z
    .object({
        name: z.string().trim().min(2, 'Logradouro inválido').max(150).optional(),
        district: z.string().trim().min(2, 'Bairro inválido').max(120).optional(),
        city: z.string().trim().min(2, 'Cidade inválida').max(120).optional()
    })
    .refine(
        (data) => data.name !== undefined || data.district !== undefined || data.city !== undefined,
        { message: 'Informe ao menos um campo para atualizar o endereço' }
    )

export default async function UpdateMyAddressController(request, response) {
    const addressId = Number(request.params.id)
    if (!Number.isInteger(addressId) || addressId <= 0) {
        return response.status(400).json({ error: 'ID de endereço inválido' })
    }

    const parsed = updateAddressSchema.safeParse(request.body)
    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Dados de endereço inválidos'
        return response.status(400).json({ error: message })
    }

    try {
        const updated = await AddressService.updateForUser(request.userId, addressId, parsed.data)
        return response.status(200).json(updated)
    } catch (error) {
        return sendErrorResponse(response, error, 'UpdateMyAddressController')
    }
}
