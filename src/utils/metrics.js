import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client'

export const register = new Registry()

collectDefaultMetrics({ register })

export const httpRequestsTotal = new Counter({
    name: 'http_requests_total',
    help: 'Total de requisicoes HTTP por metodo, rota e status',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
})

export const httpRequestDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duracao das requisicoes HTTP em segundos',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
})

export const cacheHitsTotal = new Counter({
    name: 'cache_hits_total',
    help: 'Total de acertos (HIT) no cache Redis',
    registers: [register]
})

export const cacheMissesTotal = new Counter({
    name: 'cache_misses_total',
    help: 'Total de falhas (MISS) no cache Redis',
    registers: [register]
})

export const jobsDispatchedTotal = new Counter({
    name: 'jobs_dispatched_total',
    help: 'Total de Jobs despachados no RabbitMQ por nome do Job',
    labelNames: ['job'],
    registers: [register]
})

jobsDispatchedTotal.labels('SyncElasticJob').inc(0)
jobsDispatchedTotal.labels('SaveMessageJob').inc(0)
