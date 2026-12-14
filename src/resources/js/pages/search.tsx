import { StrictMode, useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../../css/tokens.css'
import '../../css/base.css'
import { searchUsers } from '../api/searchApi'
import { useAuthGuard } from '../hooks/useAuthGuard'
import { useAxios } from '../hooks/useAxios'
import { useDebounce } from '../hooks/useDebounce'
import { Header } from '../components/Header'
import { Avatar } from '../components/Avatar'
import { SearchIcon } from '../components/Icons'
import { StatusFeedback } from '../components/StatusFeedback'

const PAGE_LIMIT = 10
const DEBOUNCE_DELAY_MS = 300

function SearchPage() {
    const isAuthenticated = useAuthGuard()
    const [query, setQuery] = useState<string>('')
    const [page, setPage] = useState<number>(1)
    const debouncedQuery = useDebounce(query, DEBOUNCE_DELAY_MS)

    useEffect(() => {
        setPage(1)
    }, [debouncedQuery])

    const fetchResults = useCallback(
        (signal: AbortSignal) => searchUsers(debouncedQuery, page, PAGE_LIMIT, signal),
        [debouncedQuery, page]
    )

    const { data, isLoading, error } = useAxios(fetchResults)

    const handlePreviousPage = () => {
        setPage((current) => Math.max(1, current - 1))
    }

    const handleNextPage = () => {
        if (data?.next) {
            setPage(data.next)
        }
    }

    if (!isAuthenticated) {
        return null
    }

    const results = data?.data ?? []
    const total = data?.total ?? 0
    const nextPage = data?.next ?? null
    const isEmpty = !isLoading && !error && results.length === 0

    return (
        <Header activePage="search">
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Busca de Usuários</h1>
                        <p className="page-subtitle">
                            Encontre rapidamente alunos por nome ou e-mail com tolerância a erros de
                            digitação.
                        </p>
                    </div>
                    <span className="badge badge--mono">Resultados: {total}</span>
                </div>

                <section className="panel" aria-label="Filtro de busca">
                    <div className="field">
                        <label className="field__label" htmlFor="search-input">
                            Pesquisar por nome ou e-mail
                        </label>
                        <div className="search-field">
                            <span className="search-field__icon">
                                <SearchIcon size={18} />
                            </span>
                            <input
                                id="search-input"
                                type="search"
                                className="field__input search-field__input"
                                placeholder="Digite um nome ou e-mail (ex.: Maximus, Ana, teste@)..."
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>
                </section>

                <div style={{ marginTop: '1.5rem' }}>
                    <StatusFeedback
                        isLoading={isLoading}
                        error={error}
                        isEmpty={isEmpty}
                        loadingMessage="Buscando usuários..."
                        emptyMessage="Nenhum usuário encontrado para o termo informado."
                    />

                    {!isLoading && !error && results.length > 0 && (
                        <>
                            <div className="table-wrap">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Usuário</th>
                                            <th>E-mail</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {results.map((user) => (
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
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="pagination-bar">
                                <span className="field__hint mono">
                                    Página {page} · {total} registros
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
                </div>
            </main>
        </Header>
    )
}

const container = document.getElementById('root')
if (container) {
    createRoot(container).render(
        <StrictMode>
            <SearchPage />
        </StrictMode>
    )
}
