import UserModel from '../Models/UserModel.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import rabbit from '../../database/connections/rabbit.js'
import sequelize from '../../database/connections/sequelize.js'

const SYNC_ELASTIC_QUEUE = 'sync-elastic'

export default {
    name: 'reindex',
    description: 'Despacha SyncElasticJob para reindexar todos os usuarios no Elasticsearch',

    async handle() {
        try {
            const users = await UserModel.findAll({
                attributes: ['id', 'name', 'email'],
                order: [['id', 'ASC']]
            })

            await rabbit.connect()

            for (const user of users) {
                await SyncElasticJob.dispatch(SYNC_ELASTIC_QUEUE, {
                    action: 'index',
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    }
                })
            }

            console.log(
                `Reindex concluido: ${users.length} SyncElasticJob(s) despachados na fila ${SYNC_ELASTIC_QUEUE}.`
            )
        } finally {
            await rabbit.close()
            await sequelize.close()
        }
    }
}
