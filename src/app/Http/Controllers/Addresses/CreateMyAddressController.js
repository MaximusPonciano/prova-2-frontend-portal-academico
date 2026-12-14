import { z } from 'zod'
import AddressService from '../../../Services/AddressService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

const createAddressSchema = z.object({
    name: z.string().trim().min(2, 'Logradouro obrigatório').max(150),
    district: z.string().trim().min(2, 'Bairro obrigatório').max(120),
    city: z.string().trim().min(2, 'Cidade obrigatória').max(120)
})

export default async function CreateMyAddressController(request, response) {
    const parsed = createAddressSchema.safeParse(request.body)

    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Dados de endereço inválidos'
        return response.status(400).json({ error: message })
    }

    try {
        const created = await AddressService.createForUser(request.userId, parsed.data)
        return response.status(201).json(created)
    } catch (error) {
        return sendErrorResponse(response, error, 'CreateMyAddressController')
    }
}
