import { register } from '../../../../utils/metrics.js'

export default async function GetMetricsController(_request, response) {
    const metricsOutput = await register.metrics()
    return response.status(200).set('Content-Type', register.contentType).send(metricsOutput)
}
