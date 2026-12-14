import { StrictMode, useCallback, useState } from 'react'
import type { FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import '../../css/tokens.css'
import '../../css/base.css'
import { courseApi } from '../api/courseApi'
import { getErrorMessage } from '../api/_clientApi'
import { useAuthGuard } from '../hooks/useAuthGuard'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'
import { StatusFeedback } from '../components/StatusFeedback'
import type { Course } from '../types/course'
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

function CoursesPage() {
    const isAuthenticated = useAuthGuard()
    const [page, setPage] = useState<number>(1)

    const fetchCourses = useCallback(
        (signal: AbortSignal) => courseApi.list(page, PAGE_LIMIT, signal),
        [page]
    )
    const { data, isLoading, error, reload } = useAxios(fetchCourses)

    const [editingId, setEditingId] = useState<number | null>(null)
    const [name, setName] = useState<string>('')
    const [professor, setProfessor] = useState<string>('')
    const [description, setDescription] = useState<string>('')
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [formError, setFormError] = useState<string>('')
    const [successMessage, setSuccessMessage] = useState<string>('')

    const resetForm = () => {
        setEditingId(null)
        setName('')
        setProfessor('')
        setDescription('')
    }

    const handleStartEdit = (course: Course) => {
        setEditingId(course.id)
        setName(course.name)
        setProfessor(course.professor)
        setDescription(course.description ?? '')
        setFormError('')
        setSuccessMessage('')
    }

    const handleCancelEdit = () => {
        resetForm()
        setFormError('')
    }

    const handlePreviousPage = () => {
        setPage((current) => Math.max(1, current - 1))
    }

    const handleNextPage = () => {
        if (data?.payload.next) {
            setPage(data.payload.next)
        }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setFormError('')
        setSuccessMessage('')

        if (name.trim().length < 2 || professor.trim().length < 2) {
            setFormError('Informe o nome do curso e o professor (mínimo 2 caracteres).')
            return
        }

        const payload = {
            name: name.trim(),
            professor: professor.trim(),
            description: description.trim() ? description.trim() : null
        }

        setIsSaving(true)
        try {
            if (editingId !== null) {
                await courseApi.update(editingId, payload)
                setSuccessMessage(`Curso #${editingId} atualizado com sucesso.`)
                resetForm()
                reload()
                return
            }

            await courseApi.create(payload)
            setSuccessMessage('Curso criado com sucesso.')
            resetForm()
            reload()
        } catch (err: unknown) {
            setFormError(getErrorMessage(err))
        } finally {
            setIsSaving(false)
        }
    }

    const handleDelete = async (courseId: number) => {
        setFormError('')
        setSuccessMessage('')
        setIsSaving(true)
        try {
            await courseApi.remove(courseId)
            if (editingId === courseId) {
                resetForm()
            }
            setSuccessMessage(`Curso #${courseId} removido.`)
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

    const courses = data?.payload.data ?? []
    const total = data?.payload.total ?? 0
    const nextPage = data?.payload.next ?? null
    const cacheStatus = data?.cacheStatus ?? null
    const isEditing = editingId !== null
    const isEmpty = !isLoading && !error && courses.length === 0

    return (
        <Header activePage="courses">
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Cursos</h1>
                        <p className="page-subtitle">
                            Gerencie o catálogo de disciplinas e professores do portal.
                        </p>
                    </div>
                    <div className="toolbar-actions">
                        <span className={getCacheBadgeClass(cacheStatus)}>
                            <span className="badge__dot" aria-hidden="true" />
                            X-Cache: {cacheStatus ?? '—'}
                        </span>
                    </div>
                </div>

                <div className="split-grid">
                    <section className="panel panel--sticky" aria-labelledby="course-form-heading">
                        <h2 id="course-form-heading" className="section-heading">
                            {isEditing ? `Editar curso #${editingId}` : 'Novo curso'}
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
                                <label className="field__label" htmlFor="course-name">
                                    Nome do curso
                                </label>
                                <input
                                    id="course-name"
                                    type="text"
                                    className="field__input"
                                    placeholder="Ex.: Engenharia de Software"
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    disabled={isSaving}
                                    required
                                />
                            </div>

                            <div className="field">
                                <label className="field__label" htmlFor="course-prof">
                                    Professor
                                </label>
                                <input
                                    id="course-prof"
                                    type="text"
                                    className="field__input"
                                    placeholder="Ex.: Prof. Luan Lourenço"
                                    value={professor}
                                    onChange={(event) => setProfessor(event.target.value)}
                                    disabled={isSaving}
                                    required
                                />
                            </div>

                            <div className="field">
                                <label className="field__label" htmlFor="course-desc">
                                    Descrição (opcional)
                                </label>
                                <textarea
                                    id="course-desc"
                                    rows={3}
                                    className="field__textarea"
                                    placeholder="Resumo da ementa e objetivos..."
                                    value={description}
                                    onChange={(event) => setDescription(event.target.value)}
                                    disabled={isSaving}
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
                                          : 'Criar curso'}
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

                    <section aria-label="Lista de cursos">
                        <StatusFeedback
                            isLoading={isLoading}
                            error={error}
                            isEmpty={isEmpty}
                            emptyMessage="Nenhum curso cadastrado."
                        />

                        {!isLoading && !error && courses.length > 0 && (
                            <>
                                <div className="table-wrap">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Curso</th>
                                                <th>Professor</th>
                                                <th>Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {courses.map((course) => (
                                                <tr key={course.id}>
                                                    <td className="mono">#{course.id}</td>
                                                    <td>
                                                        <strong>{course.name}</strong>
                                                        {course.description && (
                                                            <div className="course-card__meta">
                                                                {course.description}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td>{course.professor}</td>
                                                    <td>
                                                        <div className="row-actions">
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm"
                                                                onClick={() =>
                                                                    handleStartEdit(course)
                                                                }
                                                                disabled={isSaving}
                                                            >
                                                                Editar
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="btn btn-danger btn-sm"
                                                                onClick={() =>
                                                                    void handleDelete(course.id)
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

                                <div className="pagination-bar">
                                    <span className="field__hint mono">
                                        Página {page} · {total} cursos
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
            <CoursesPage />
        </StrictMode>
    )
}
