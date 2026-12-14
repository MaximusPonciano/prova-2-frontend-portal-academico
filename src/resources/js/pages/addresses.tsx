import { StrictMode, useCallback, useState } from 'react'
import type { FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import '../../css/tokens.css'
import '../../css/base.css'
import {
    createMyAddress,
    deleteMyAddress,
    listMyAddresses,
    updateMyAddress
} from '../api/addressApi'
import { getErrorMessage } from '../api/_clientApi'
import { useAuthGuard } from '../hooks/useAuthGuard'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'
import { StatusFeedback } from '../components/StatusFeedback'
import type { Address } from '../types/address'

function AddressesPage() {
    const isAuthenticated = useAuthGuard()
    const fetchAddresses = useCallback((signal: AbortSignal) => listMyAddresses(signal), [])
    const { data, isLoading, error, reload } = useAxios(fetchAddresses)

    const [editingId, setEditingId] = useState<number | null>(null)
    const [name, setName] = useState<string>('')
    const [district, setDistrict] = useState<string>('')
    const [city, setCity] = useState<string>('')
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [formError, setFormError] = useState<string>('')
    const [successMessage, setSuccessMessage] = useState<string>('')

    const resetForm = () => {
        setEditingId(null)
        setName('')
        setDistrict('')
        setCity('')
    }

    const handleStartEdit = (address: Address) => {
        setEditingId(address.id)
        setName(address.name)
        setDistrict(address.district)
        setCity(address.city)
        setFormError('')
        setSuccessMessage('')
    }

    const handleCancelEdit = () => {
        resetForm()
        setFormError('')
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setFormError('')
        setSuccessMessage('')

        if (name.trim().length < 2 || district.trim().length < 2 || city.trim().length < 2) {
            setFormError('Preencha logradouro, bairro e cidade (mínimo 2 caracteres cada).')
            return
        }

        const payload = {
            name: name.trim(),
            district: district.trim(),
            city: city.trim()
        }

        setIsSaving(true)
        try {
            if (editingId !== null) {
                await updateMyAddress(editingId, payload)
                setSuccessMessage(`Endereço #${editingId} atualizado com sucesso.`)
                resetForm()
                reload()
                return
            }

            await createMyAddress(payload)
            setSuccessMessage('Endereço cadastrado com sucesso.')
            resetForm()
            reload()
        } catch (err: unknown) {
            setFormError(getErrorMessage(err))
        } finally {
            setIsSaving(false)
        }
    }

    const handleDelete = async (addressId: number) => {
        setFormError('')
        setSuccessMessage('')
        setIsSaving(true)
        try {
            await deleteMyAddress(addressId)
            if (editingId === addressId) {
                resetForm()
            }
            setSuccessMessage(`Endereço #${addressId} removido.`)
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

    const addresses = data ?? []
    const isEditing = editingId !== null
    const isEmpty = !isLoading && !error && addresses.length === 0

    return (
        <Header activePage="addresses">
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Meus Endereços</h1>
                        <p className="page-subtitle">
                            Cadastre, edite ou remova os endereços vinculados à sua conta.
                        </p>
                    </div>
                </div>

                <div className="split-grid">
                    <section className="panel panel--sticky" aria-labelledby="address-form-heading">
                        <h2 id="address-form-heading" className="section-heading">
                            {isEditing ? `Editar endereço #${editingId}` : 'Novo endereço'}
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
                                <label className="field__label" htmlFor="addr-name">
                                    Logradouro e número
                                </label>
                                <input
                                    id="addr-name"
                                    type="text"
                                    className="field__input"
                                    placeholder="Ex.: Rua das Flores, 120"
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    disabled={isSaving}
                                    required
                                />
                            </div>

                            <div className="field">
                                <label className="field__label" htmlFor="addr-district">
                                    Bairro
                                </label>
                                <input
                                    id="addr-district"
                                    type="text"
                                    className="field__input"
                                    placeholder="Ex.: Centro"
                                    value={district}
                                    onChange={(event) => setDistrict(event.target.value)}
                                    disabled={isSaving}
                                    required
                                />
                            </div>

                            <div className="field">
                                <label className="field__label" htmlFor="addr-city">
                                    Cidade
                                </label>
                                <input
                                    id="addr-city"
                                    type="text"
                                    className="field__input"
                                    placeholder="Ex.: Atibaia"
                                    value={city}
                                    onChange={(event) => setCity(event.target.value)}
                                    disabled={isSaving}
                                    required
                                />
                            </div>

                            <div className="row-actions">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={isSaving}
                                >
                                    {isSaving
                                        ? 'Salvando...'
                                        : isEditing
                                          ? 'Atualizar'
                                          : 'Adicionar'}
                                </button>
                                {isEditing && (
                                    <button
                                        type="button"
                                        className="btn"
                                        onClick={handleCancelEdit}
                                        disabled={isSaving}
                                    >
                                        Cancelar
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    <section aria-label="Lista de endereços">
                        <StatusFeedback
                            isLoading={isLoading}
                            error={error}
                            isEmpty={isEmpty}
                            emptyMessage="Você ainda não cadastrou nenhum endereço."
                        />

                        {!isLoading && !error && addresses.length > 0 && (
                            <div className="table-wrap">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Logradouro</th>
                                            <th>Bairro</th>
                                            <th>Cidade</th>
                                            <th>Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {addresses.map((address) => (
                                            <tr key={address.id}>
                                                <td className="mono">#{address.id}</td>
                                                <td>
                                                    <strong>{address.name}</strong>
                                                </td>
                                                <td>{address.district}</td>
                                                <td>{address.city}</td>
                                                <td>
                                                    <div className="row-actions">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm"
                                                            onClick={() => handleStartEdit(address)}
                                                            disabled={isSaving}
                                                        >
                                                            Editar
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() =>
                                                                void handleDelete(address.id)
                                                            }
                                                            disabled={isSaving}
                                                        >
                                                            Excluir
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </Header>
    )
}

const container = document.getElementById('root')
if (container) {
    createRoot(container).render(
        <StrictMode>
            <AddressesPage />
        </StrictMode>
    )
}
