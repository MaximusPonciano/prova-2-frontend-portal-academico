import { createJob } from '../../utils/job.js'
import ElasticService from '../Services/ElasticService.js'

const SyncElasticJob = createJob({
    name: 'SyncElasticJob',
    handle: async (payload) => {
        if (payload?.action === 'delete') {
            await ElasticService.deleteUser(payload.id)
            return
        }

        if (!payload?.user?.id) {
            throw new Error('SyncElasticJob requer payload.user com id válido.')
        }

        await ElasticService.indexUser({
            id: payload.user.id,
            name: payload.user.name,
            email: payload.user.email
        })
    }
})

export default SyncElasticJob
