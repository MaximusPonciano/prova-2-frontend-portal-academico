import { StrictMode, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import '../../css/tokens.css'
import '../../css/base.css'
import { fetchMyPictureBlob, uploadMyPicture } from '../api/userApi'
import { getErrorMessage } from '../api/_clientApi'
import { useAuthGuard } from '../hooks/useAuthGuard'
import { Header } from '../components/Header'
import { UploadIcon } from '../components/Icons'
import { StatusFeedback } from '../components/StatusFeedback'

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp']

const getFileExtension = (fileName: string): string => {
    const parts = fileName.split('.')
    if (parts.length < 2) {
        return ''
    }
    return parts[parts.length - 1].toLowerCase()
}

function PicturePage() {
    const isAuthenticated = useAuthGuard()
    const fileInputRef = useRef<HTMLInputElement | null>(null)

    const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null)
    const [isLoadingCurrent, setIsLoadingCurrent] = useState<boolean>(true)
    const [loadError, setLoadError] = useState<string>('')
    const [reloadTick, setReloadTick] = useState<number>(0)

    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [isUploading, setIsUploading] = useState<boolean>(false)
    const [uploadError, setUploadError] = useState<string>('')
    const [successMessage, setSuccessMessage] = useState<string>('')

    useEffect(() => {
        if (!isAuthenticated) {
            return
        }

        const controller = new AbortController()
        let activeObjectUrl: string | null = null
        setIsLoadingCurrent(true)
        setLoadError('')

        const loadPicture = async () => {
            try {
                const blob = await fetchMyPictureBlob(controller.signal)
                if (controller.signal.aborted) {
                    return
                }
                activeObjectUrl = URL.createObjectURL(blob)
                setCurrentImageUrl(activeObjectUrl)
            } catch (err: unknown) {
                if (axios.isCancel(err) || controller.signal.aborted) {
                    return
                }
                if (axios.isAxiosError(err) && err.response?.status === 404) {
                    setCurrentImageUrl(null)
                    return
                }
                setLoadError(getErrorMessage(err))
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoadingCurrent(false)
                }
            }
        }

        void loadPicture()

        return () => {
            controller.abort()
            if (activeObjectUrl) {
                URL.revokeObjectURL(activeObjectUrl)
            }
        }
    }, [isAuthenticated, reloadTick])

    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl(null)
            return
        }

        const objectUrl = URL.createObjectURL(selectedFile)
        setPreviewUrl(objectUrl)

        return () => {
            URL.revokeObjectURL(objectUrl)
        }
    }, [selectedFile])

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        setUploadError('')
        setSuccessMessage('')

        const file = event.target.files?.[0] ?? null
        if (!file) {
            setSelectedFile(null)
            return
        }

        const extension = getFileExtension(file.name)
        const isAllowed = ALLOWED_EXTENSIONS.includes(extension)

        if (!isAllowed) {
            setSelectedFile(null)
            setUploadError(
                `Extensão ".${extension || 'desconhecida'}" inválida. Use: ${ALLOWED_EXTENSIONS.join(', ')}.`
            )
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
            return
        }

        setSelectedFile(file)
    }

    const handleUploadSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setUploadError('')
        setSuccessMessage('')

        if (!selectedFile) {
            setUploadError('Selecione uma imagem válida antes de enviar.')
            return
        }

        setIsUploading(true)
        try {
            await uploadMyPicture(selectedFile)
            setSelectedFile(null)
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
            setSuccessMessage('Foto atualizada com sucesso.')
            setReloadTick((current) => current + 1)
        } catch (err: unknown) {
            setUploadError(getErrorMessage(err))
        } finally {
            setIsUploading(false)
        }
    }

    if (!isAuthenticated) {
        return null
    }

    return (
        <Header activePage="picture">
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Minha Foto</h1>
                        <p className="page-subtitle">
                            Envie ou atualize sua foto de perfil com pré-visualização imediata.
                        </p>
                    </div>
                </div>

                <div className="media-grid">
                    <section className="panel" aria-labelledby="current-photo-title">
                        <h2 id="current-photo-title" className="section-heading">
                            Foto atual
                        </h2>

                        <StatusFeedback
                            isLoading={isLoadingCurrent}
                            error={loadError}
                            isEmpty={!isLoadingCurrent && !loadError && !currentImageUrl}
                            emptyMessage="Você ainda não enviou nenhuma foto de perfil."
                        />

                        {!isLoadingCurrent && !loadError && currentImageUrl && (
                            <div className="avatar-frame">
                                <img
                                    src={currentImageUrl}
                                    alt="Foto atual do perfil"
                                    className="avatar-img"
                                />
                            </div>
                        )}
                    </section>

                    <section className="panel" aria-labelledby="upload-photo-title">
                        <h2 id="upload-photo-title" className="section-heading">
                            Enviar nova foto
                        </h2>

                        {uploadError && (
                            <div className="alert alert--error" role="alert">
                                {uploadError}
                            </div>
                        )}

                        {successMessage && (
                            <div className="alert alert--success" role="status">
                                {successMessage}
                            </div>
                        )}

                        <form className="form-stack" onSubmit={handleUploadSubmit} noValidate>
                            <label className="dropzone" htmlFor="picture-file">
                                <UploadIcon size={24} />
                                <span className="dropzone__title">
                                    {selectedFile
                                        ? selectedFile.name
                                        : 'Clique para selecionar uma imagem'}
                                </span>
                                <span className="field__hint">
                                    Formatos aceitos: {ALLOWED_EXTENSIONS.join(', ')} (máx. 5 MB)
                                </span>
                                <input
                                    ref={fileInputRef}
                                    id="picture-file"
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.gif,.webp"
                                    className="dropzone__input"
                                    onChange={handleFileChange}
                                    disabled={isUploading}
                                />
                            </label>

                            {previewUrl && (
                                <div>
                                    <span className="field__hint">Pré-visualização:</span>
                                    <div className="avatar-frame">
                                        <img
                                            src={previewUrl}
                                            alt="Pré-visualização da nova foto"
                                            className="avatar-img"
                                        />
                                    </div>
                                </div>
                            )}

                            <div>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={isUploading || !selectedFile}
                                >
                                    {isUploading ? 'Enviando...' : 'Salvar foto'}
                                </button>
                            </div>
                        </form>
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
            <PicturePage />
        </StrictMode>
    )
}
