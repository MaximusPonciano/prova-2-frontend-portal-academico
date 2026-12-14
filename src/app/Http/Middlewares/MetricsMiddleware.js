import { httpRequestDuration, httpRequestsTotal } from '../../../utils/metrics.js'

export default function MetricsMiddleware(request, response, next) {
    if (request.path === '/metrics') {
        return next()
    }

    const startTime = process.hrtime.bigint()

    response.on('finish', () => {
        const elapsedSeconds = Number(process.hrtime.bigint() - startTime) / 1e9
        const route = request.route?.path ?? request.path ?? 'unknown'
        const labels = {
            method: request.method,
            route,
            status: String(response.statusCode)
        }

        httpRequestsTotal.inc(labels)
        httpRequestDuration.observe(labels, elapsedSeconds)
    })

    return next()
}
