import { StrictMode, useCallback, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../../css/tokens.css'
import '../../css/base.css'
import { listUsers } from '../api/userApi'
import { useAuthGuard } from '../hooks/useAuthGuard'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'
import { Avatar } from '../components/Avatar'
import { RefreshIcon } from '../components/Icons'
import { StatusFeedback } from '../components/StatusFeedback'
import type { CacheStatus } from '../types/pagination'

const PAGE_LIMIT = 10

const getCacheBadgeClass = (status: CacheStatus): string => {
    if (status === 'HIT') {
        return 'badge badge--mono badge--success'
    }
    if (status === 'MISS') {
        return 'badge badge--mono badge--warning'
    }
    return 'badge badge--mono badge--neutral'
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
        <Header activePage="users">
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Diretório de Usuários</h1>
                        <p className="page-subtitle">
                            Consulte os participantes cadastrados no portal com paginação e cache.
                        </p>
                    </div>
                    <div className="toolbar-actions">
                        <span className={getCacheBadgeClass(cacheStatus)}>
                            <span className="badge__dot" aria-hidden="true" />
                            X-Cache: {cacheStatus ?? '—'}
                        </span>
                        <button
                            type="button"
                            className="btn btn-sm"
                            onClick={handleRefresh}
                            disabled={isLoading}
                        >
                            <RefreshIcon size={15} />
                            <span>Atualizar</span>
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
                                        <th>Usuário</th>
                                        <th>E-mail</th>
                                        <th>Foto</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => (
                                        <tr key={user.id}>
                                            <td className="mono">#{user.id}</td>
                                            <td>
                                                <div className="user-cell">
                                                    <Avatar name={user.name} />
                                                    <span className="user-cell__name">
                                                        {user.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="mono">{user.email}</td>
                                            <td>
                                                <span
                                                    className={
                                                        user.picture
                                                            ? 'badge badge--success'
                                                            : 'badge badge--neutral'
                                                    }
                                                >
                                                    {user.picture ? 'Enviada' : 'Sem foto'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="pagination-bar">
                            <span className="field__hint mono">
                                Página {page} · {total} usuários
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
        </Header>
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
