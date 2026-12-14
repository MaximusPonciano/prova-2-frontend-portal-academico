import { StrictMode, useCallback, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../../css/tokens.css'
import '../../css/base.css'
import { listUsers } from '../api/userApi'
import { useAuthGuard } from '../hooks/useAuthGuard'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'
import { StatusFeedback } from '../components/StatusFeedback'
import type { CacheStatus } from '../types/pagination'

const PAGE_LIMIT = 10

const getCacheBadgeClass = (status: CacheStatus): string => {
    if (status === 'HIT') {
        return 'badge-mono badge-hit'
    }
    if (status === 'MISS') {
        return 'badge-mono badge-miss'
    }
    return 'badge-mono'
}

function UsersPage() {
    const isAuthenticated = useAuthGuard()
    const [page, setPage] = useState<number>(1)

    const fetchPage = useCallback(
        (signal: AbortSignal) => listUsers(page, PAGE_LIMIT, signal),
        [page]
    )

    const { data, isLoading, error, reload } = useAxios(fetchPage)

    const handlePreviousPage = () => {
        setPage((current) => Math.max(1, current - 1))
    }

    const handleNextPage = () => {
        if (data?.payload.next) {
            setPage(data.payload.next)
        }
    }

    const handleRefresh = () => {
        reload()
    }

    if (!isAuthenticated) {
        return null
    }

    const users = data?.payload.data ?? []
    const total = data?.payload.total ?? 0
    const nextPage = data?.payload.next ?? null
    const cacheStatus = data?.cacheStatus ?? null
    const isEmpty = !isLoading && !error && users.length === 0

    return (
        <>
            <Header activePage="users" />
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Diretório de Usuários</h1>
                        <p className="page-subtitle">
                            Listagem paginada do portal com indicador de cache Redis.
                        </p>
                    </div>
                    <div className="toolbar-actions">
                        <span className={getCacheBadgeClass(cacheStatus)}>
                            X-Cache: {cacheStatus ?? '—'}
                        </span>
                        <button
                            type="button"
                            className="btn btn-sm"
                            onClick={handleRefresh}
                            disabled={isLoading}
                        >
                            Atualizar
                        </button>
                    </div>
                </div>

                <StatusFeedback
                    isLoading={isLoading}
                    error={error}
                    isEmpty={isEmpty}
                    emptyMessage="Nenhum usuário encontrado nesta página."
                />

                {!isLoading && !error && users.length > 0 && (
                    <>
                        <div className="table-wrap">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Nome</th>
                                        <th>E-mail</th>
                                        <th>Foto</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => (
                                        <tr key={user.id}>
                                            <td className="mono">#{user.id}</td>
                                            <td>{user.name}</td>
                                            <td className="mono">{user.email}</td>
                                            <td className="mono">{user.picture ?? 'sem foto'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="pagination-bar">
                            <span className="field__hint">
                                Página {page} · Total: {total} usuários
                            </span>
                            <div className="toolbar-actions">
                                <button
                                    type="button"
                                    className="btn btn-sm"
                                    onClick={handlePreviousPage}
                                    disabled={page <= 1}
                                >
                                    Anterior
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={handleNextPage}
                                    disabled={nextPage === null}
                                >
                                    Próxima
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </main>
        </>
    )
}

const container = document.getElementById('root')
if (container) {
    createRoot(container).render(
        <StrictMode>
            <UsersPage />
        </StrictMode>
    )
}
