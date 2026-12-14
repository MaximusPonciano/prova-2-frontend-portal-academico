import { StrictMode, useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import '../../css/tokens.css'
import '../../css/base.css'
import { courseApi } from '../api/courseApi'
import { getMe } from '../api/userApi'
import { syncMyCourses } from '../api/enrollmentApi'
import { getErrorMessage } from '../api/_clientApi'
import { useAuthGuard } from '../hooks/useAuthGuard'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'
import { StatusFeedback } from '../components/StatusFeedback'
import type { Course } from '../types/course'

const MAX_COURSES_LIMIT = 50

const toggleCourse = (selectedIds: number[], courseId: number): number[] => {
    const isSelected = selectedIds.includes(courseId)
    if (isSelected) {
        return selectedIds.filter((id) => id !== courseId)
    }
    return [...selectedIds, courseId]
}

type EnrollmentsBootstrap = {
    allCourses: Course[]
    enrolledIds: number[]
}

function EnrollmentsPage() {
    const isAuthenticated = useAuthGuard()

    const fetchBootstrap = useCallback(
        async (signal: AbortSignal): Promise<EnrollmentsBootstrap> => {
            const [coursesResponse, profile] = await Promise.all([
                courseApi.list(1, MAX_COURSES_LIMIT, signal),
                getMe(signal)
            ])

            return {
                allCourses: coursesResponse.payload.data,
                enrolledIds: profile.courses.map((course) => course.id)
            }
        },
        []
    )

    const { data, isLoading, error, reload } = useAxios(fetchBootstrap)

    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [saveError, setSaveError] = useState<string>('')
    const [successMessage, setSuccessMessage] = useState<string>('')

    useEffect(() => {
        if (!data) {
            return
        }
        setSelectedIds(data.enrolledIds)
    }, [data])

    const handleToggleCourse = (courseId: number) => {
        setSaveError('')
        setSuccessMessage('')
        setSelectedIds((current) => toggleCourse(current, courseId))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setSaveError('')
        setSuccessMessage('')
        setIsSaving(true)

        try {
            const updatedCourses = await syncMyCourses(selectedIds)
            setSelectedIds(updatedCourses.map((course) => course.id))
            setSuccessMessage(`Matrículas atualizadas (${updatedCourses.length} cursos ativos).`)
            reload()
        } catch (err: unknown) {
            setSaveError(getErrorMessage(err))
        } finally {
            setIsSaving(false)
        }
    }

    if (!isAuthenticated) {
        return null
    }

    const allCourses = data?.allCourses ?? []
    const isEmpty = !isLoading && !error && allCourses.length === 0

    return (
        <>
            <Header activePage="enrollments" />
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Minha Matrícula</h1>
                        <p className="page-subtitle">
                            Relação N×N (<span className="mono">user_courses</span>): os cursos
                            selecionados liberam acesso às respectivas salas no Chat.
                        </p>
                    </div>
                    <span className="badge-mono">Selecionados: {selectedIds.length}</span>
                </div>

                <StatusFeedback
                    isLoading={isLoading}
                    error={error}
                    isEmpty={isEmpty}
                    emptyMessage="Nenhum curso disponível para matrícula."
                />

                {!isLoading && !error && allCourses.length > 0 && (
                    <form className="form-stack" onSubmit={handleSubmit}>
                        {saveError && (
                            <div className="alert alert--error" role="alert">
                                {saveError}
                            </div>
                        )}

                        {successMessage && (
                            <div className="alert alert--success" role="status">
                                {successMessage}
                            </div>
                        )}

                        <div className="checkbox-list" role="group" aria-label="Cursos disponíveis">
                            {allCourses.map((course) => {
                                const isChecked = selectedIds.includes(course.id)
                                const rowClass = isChecked
                                    ? 'checkbox-row checkbox-row--checked'
                                    : 'checkbox-row'
                                return (
                                    <label key={course.id} className={rowClass}>
                                        <input
                                            type="checkbox"
                                            className="checkbox-row__input"
                                            checked={isChecked}
                                            onChange={() => handleToggleCourse(course.id)}
                                            disabled={isSaving}
                                        />
                                        <div>
                                            <div className="checkbox-row__title">
                                                <span className="mono">#{course.id}</span> ·{' '}
                                                {course.name}
                                            </div>
                                            <div className="checkbox-row__meta">
                                                {course.professor}
                                                {course.description
                                                    ? ` — ${course.description}`
                                                    : ''}
                                            </div>
                                        </div>
                                    </label>
                                )
                            })}
                        </div>

                        <div>
                            <button type="submit" className="btn btn-primary" disabled={isSaving}>
                                {isSaving ? 'Salvando matrículas...' : 'Salvar matrículas'}
                            </button>
                        </div>
                    </form>
                )}
            </main>
        </>
    )
}

const container = document.getElementById('root')
if (container) {
    createRoot(container).render(
        <StrictMode>
            <EnrollmentsPage />
        </StrictMode>
    )
}
