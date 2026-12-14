import AddressModel from '../Models/AddressModel.js'
import { createHttpError } from '../../utils/httpError.js'

const AddressService = {
    async listByUser(userId) {
        return AddressModel.findAll({
            where: { user_id: userId },
            order: [['id', 'ASC']]
        })
    },

    async createForUser(userId, { name, district, city }) {
        return AddressModel.create({
            user_id: userId,
            name: name.trim(),
            district: district.trim(),
            city: city.trim()
        })
    },

    async updateForUser(userId, addressId, { name, district, city }) {
        const address = await AddressModel.findOne({
            where: { id: addressId, user_id: userId }
        })

        if (!address) {
            throw createHttpError(404, 'Endereço não encontrado')
        }

        const updates = {}

        if (name !== undefined) {
            updates.name = name.trim()
        }

        if (district !== undefined) {
            updates.district = district.trim()
        }

        if (city !== undefined) {
            updates.city = city.trim()
        }

        await address.update(updates)
        return address
    },

    async removeForUser(userId, addressId) {
        const deletedCount = await AddressModel.destroy({
            where: { id: addressId, user_id: userId }
        })

        if (deletedCount === 0) {
            throw createHttpError(404, 'Endereço não encontrado')
        }
    }
}

export default AddressService
