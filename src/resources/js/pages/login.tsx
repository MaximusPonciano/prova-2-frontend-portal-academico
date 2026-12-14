import { StrictMode, useState } from 'react'
import type { FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import '../../css/tokens.css'
import '../../css/base.css'
import { login, register } from '../api/authApi'
import { setAuthCookie } from '../api/cookie'
import { getErrorMessage } from '../api/_clientApi'

const MIN_PASSWORD_LENGTH = 6

function LoginPage() {
    const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false)
    const [name, setName] = useState<string>('')
    const [email, setEmail] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [error, setError] = useState<string>('')
    const [successMessage, setSuccessMessage] = useState<string>('')

    const handleSelectLogin = () => {
        setIsRegisterMode(false)
        setError('')
        setSuccessMessage('')
    }

    const handleSelectRegister = () => {
        setIsRegisterMode(true)
        setError('')
        setSuccessMessage('')
    }

    const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError('')
        setSuccessMessage('')

        if (!email.trim() || !password) {
            setError('Preencha e-mail e senha para entrar.')
            return
        }

        setIsLoading(true)
        try {
            const response = await login({ email: email.trim(), password })
            setAuthCookie(response.token)
            window.location.href = '/users.html'
        } catch (err: unknown) {
            setError(getErrorMessage(err))
        } finally {
            setIsLoading(false)
        }
    }

    const handleRegisterSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError('')
        setSuccessMessage('')

        if (name.trim().length < 2) {
            setError('Informe seu nome completo (mínimo 2 caracteres).')
            return
        }

        if (!email.trim().includes('@')) {
            setError('Informe um e-mail válido.')
            return
        }

        if (password.length < MIN_PASSWORD_LENGTH) {
            setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`)
            return
        }

        setIsLoading(true)
        try {
            await register({ name: name.trim(), email: email.trim(), password })
            setIsRegisterMode(false)
            setPassword('')
            setSuccessMessage('Conta criada com sucesso. Faça login para continuar.')
        } catch (err: unknown) {
            setError(getErrorMessage(err))
        } finally {
            setIsLoading(false)
        }
    }

    const loginTabClass = isRegisterMode ? 'auth-tab' : 'auth-tab auth-tab--active'
    const registerTabClass = isRegisterMode ? 'auth-tab auth-tab--active' : 'auth-tab'
    const handleSubmit = isRegisterMode ? handleRegisterSubmit : handleLoginSubmit
    const submitLabel = isLoading ? 'Processando...' : isRegisterMode ? 'Criar conta' : 'Entrar'

    return (
        <main className="auth-shell">
            <section className="auth-panel" aria-labelledby="auth-heading">
                <div className="site-header__brand">
                    <span className="site-header__mark" aria-hidden="true" />
                    <h1 id="auth-heading" className="page-title">
                        Portal Acadêmico
                    </h1>
                </div>
                <p className="page-subtitle">
                    Acesso autenticado via cookie <span className="mono">auth_token</span>.
                </p>

                <div className="auth-tabs" role="tablist" aria-label="Modo de acesso">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={!isRegisterMode}
                        className={loginTabClass}
                        onClick={handleSelectLogin}
                    >
                        Entrar
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={isRegisterMode}
                        className={registerTabClass}
                        onClick={handleSelectRegister}
                    >
                        Criar conta
                    </button>
                </div>

                {error && (
                    <div className="alert alert--error" role="alert">
                        {error}
                    </div>
                )}

                {successMessage && (
                    <div className="alert alert--success" role="status">
                        {successMessage}
                    </div>
                )}

                <form className="form-stack" onSubmit={handleSubmit} noValidate>
                    {isRegisterMode && (
                        <div className="field">
                            <label className="field__label" htmlFor="name">
                                Nome completo
                            </label>
                            <input
                                id="name"
                                type="text"
                                className="field__input"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                autoComplete="name"
                                disabled={isLoading}
                                required
                            />
                        </div>
                    )}

                    <div className="field">
                        <label className="field__label" htmlFor="email">
                            E-mail
                        </label>
                        <input
                            id="email"
                            type="email"
                            className="field__input"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            autoComplete="email"
                            disabled={isLoading}
                            required
                        />
                    </div>

                    <div className="field">
                        <label className="field__label" htmlFor="password">
                            Senha
                        </label>
                        <input
                            id="password"
                            type="password"
                            className="field__input"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
                            disabled={isLoading}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={isLoading}>
                        {submitLabel}
                    </button>
                </form>
            </section>
        </main>
    )
}

const container = document.getElementById('root')
if (container) {
    createRoot(container).render(
        <StrictMode>
            <LoginPage />
        </StrictMode>
    )
}
