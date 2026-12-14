import { StrictMode, useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import '../../css/tokens.css'
import '../../css/base.css'
import { getMe, updateMe } from '../api/userApi'
import { getErrorMessage } from '../api/_clientApi'
import { useAuthGuard } from '../hooks/useAuthGuard'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'
import { Avatar } from '../components/Avatar'
import { StatusFeedback } from '../components/StatusFeedback'

function ProfilePage() {
    const isAuthenticated = useAuthGuard()
    const nameInputRef = useRef<HTMLInputElement | null>(null)

    const fetchProfile = useCallback((signal: AbortSignal) => getMe(signal), [])
    const { data, isLoading, error, reload } = useAxios(fetchProfile)

    const [name, setName] = useState<string>('')
    const [email, setEmail] = useState<string>('')
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [formError, setFormError] = useState<string>('')
    const [successMessage, setSuccessMessage] = useState<string>('')

    useEffect(() => {
        if (!data) {
            return
        }
        setName(data.name)
        setEmail(data.email)
        nameInputRef.current?.focus()
    }, [data])

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setFormError('')
        setSuccessMessage('')

        if (name.trim().length < 2) {
            setFormError('O nome deve ter pelo menos 2 caracteres.')
            return
        }

        if (!email.trim().includes('@')) {
            setFormError('Informe um e-mail válido.')
            return
        }

        setIsSaving(true)
        try {
            await updateMe({ name: name.trim(), email: email.trim() })
            setSuccessMessage('Perfil atualizado com sucesso.')
            reload()
        } catch (err: unknown) {
            setFormError(getErrorMessage(err))
        } finally {
            setIsSaving(false)
        }
    }

    if (!isAuthenticated) {
        return null
    }

    const coursesCount = data?.courses?.length ?? 0
    const addressesCount = data?.addresses?.length ?? 0

    return (
        <Header activePage="profile">
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Meu Perfil</h1>
                        <p className="page-subtitle">
                            Mantenha seus dados pessoais atualizados e acompanhe o resumo da sua
                            conta.
                        </p>
                    </div>
                </div>

                <StatusFeedback isLoading={isLoading} error={error} />

                {!isLoading && !error && data && (
                    <>
                        <section className="panel" aria-label="Resumo da conta">
                            <div className="profile-banner">
                                <div className="profile-identity">
                                    <Avatar name={data.name} size="lg" />
                                    <div>
                                        <div className="profile-identity__name">{data.name}</div>
                                        <div className="profile-identity__email mono">
                                            {data.email}
                                        </div>
                                    </div>
                                </div>
                                <a href="/picture.html" className="btn btn-sm">
                                    Alterar foto
                                </a>
                            </div>

                            <div className="meta-list">
                                <div className="meta-item">
                                    <div className="meta-item__label">Identificador</div>
                                    <div className="meta-item__value mono">#{data.id}</div>
                                </div>
                                <div className="meta-item">
                                    <div className="meta-item__label">Endereços cadastrados</div>
                                    <div className="meta-item__value mono">{addressesCount}</div>
                                </div>
                                <div className="meta-item">
                                    <div className="meta-item__label">Cursos matriculados</div>
                                    <div className="meta-item__value mono">{coursesCount}</div>
                                </div>
                            </div>
                        </section>

                        <section className="panel" aria-labelledby="profile-form-title">
                            <h2 id="profile-form-title" className="section-heading">
                                Editar dados pessoais
                            </h2>

                            {formError && (
                                <div className="alert alert--error" role="alert">
                                    {formError}
                                </div>
                            )}

                            {successMessage && (
                                <div className="alert alert--success" role="status">
                                    {successMessage}
                                </div>
                            )}

                            <form className="form-stack" onSubmit={handleSubmit} noValidate>
                                <div className="field">
                                    <label className="field__label" htmlFor="profile-name">
                                        Nome completo
                                    </label>
                                    <input
                                        ref={nameInputRef}
                                        id="profile-name"
                                        type="text"
                                        className="field__input"
                                        value={name}
                                        onChange={(event) => setName(event.target.value)}
                                        disabled={isSaving}
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label className="field__label" htmlFor="profile-email">
                                        E-mail
                                    </label>
                                    <input
                                        id="profile-email"
                                        type="email"
                                        className="field__input"
                                        value={email}
                                        onChange={(event) => setEmail(event.target.value)}
                                        disabled={isSaving}
                                        required
                                    />
                                </div>

                                <div>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={isSaving}
                                    >
                                        {isSaving ? 'Salvando...' : 'Salvar alterações'}
                                    </button>
                                </div>
                            </form>
                        </section>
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
            <ProfilePage />
        </StrictMode>
    )
}
