const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 10
const MAX_LIMIT = 50

export function parsePagination(query = {}) {
    const rawPage = Number(query.page)
    const rawLimit = Number(query.limit)

    const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : DEFAULT_PAGE
    const boundedLimit =
        Number.isInteger(rawLimit) && rawLimit >= 1 ? Math.min(rawLimit, MAX_LIMIT) : DEFAULT_LIMIT

    return {
        page,
        limit: boundedLimit,
        offset: (page - 1) * boundedLimit
    }
}

export function buildPaginatedResponse({ page, limit, total, data }) {
    const hasNextPage = page * limit < total
    return {
        page,
        limit,
        total,
        next: hasNextPage ? page + 1 : null,
        data
    }
}
