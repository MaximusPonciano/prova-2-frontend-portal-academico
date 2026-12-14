import { StrictMode, useCallback, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'
import axios from 'axios'
import '../../css/tokens.css'
import '../../css/base.css'
import { getMe } from '../api/userApi'
import { listCourseMessages } from '../api/chatApi'
import { getErrorMessage } from '../api/_clientApi'
import { useAuthGuard } from '../hooks/useAuthGuard'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'
import { SendIcon } from '../components/Icons'
import { StatusFeedback } from '../components/StatusFeedback'
import type {
    ChatMessage,
    ClientToServerEvents,
    OnlineUser,
    ServerToClientEvents
} from '../types/socket'

const TYPING_TIMEOUT_MS = 2000

const formatTime = (isoDate: string): string => {
    const date = new Date(isoDate)
    if (Number.isNaN(date.getTime())) {
        return ''
    }
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

function ChatPage() {
    const isAuthenticated = useAuthGuard()
    const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null)
    const messagesEndRef = useRef<HTMLDivElement | null>(null)
    const typingTimerRef = useRef<number | null>(null)

    const fetchProfile = useCallback((signal: AbortSignal) => getMe(signal), [])
    const {
        data: profile,
        isLoading: isLoadingProfile,
        error: profileError
    } = useAxios(fetchProfile)

    const [activeRoomId, setActiveRoomId] = useState<number | null>(null)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false)
    const [chatError, setChatError] = useState<string>('')
    const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([])
    const [typingUserName, setTypingUserName] = useState<string>('')
    const [draftText, setDraftText] = useState<string>('')
    const [isSocketConnected, setIsSocketConnected] = useState<boolean>(false)

    // Seleciona a primeira sala matriculada automaticamente
    useEffect(() => {
        if (!profile || activeRoomId !== null) {
            return
        }
        const firstCourse = profile.courses[0]
        if (firstCourse) {
            setActiveRoomId(firstCourse.id)
        }
    }, [profile, activeRoomId])

    // Conexao Socket.IO autenticada via cookie auth_token (withCredentials: true)
    useEffect(() => {
        if (!isAuthenticated) {
            return
        }

        const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io({
            withCredentials: true
        })
        socketRef.current = socket

        socket.on('connect', () => {
            setIsSocketConnected(true)
            setChatError('')
        })

        socket.on('disconnect', () => {
            setIsSocketConnected(false)
        })

        socket.on('connect_error', (err) => {
            setIsSocketConnected(false)
            setChatError(err.message || 'Falha ao conectar ao WebSocket.')
        })

        socket.on('chat:error', ({ message }) => {
            setChatError(message)
        })

        socket.on('presence:list', ({ users }) => {
            setOnlineUsers(users)
        })

        socket.on('chat:message', (incoming) => {
            setMessages((current) => [...current, incoming])
        })

        socket.on('chat:typing', ({ userId, userName }) => {
            if (profile && userId === profile.id) {
                return
            }
            setTypingUserName(userName ?? `Usuário #${userId}`)
            if (typingTimerRef.current !== null) {
                window.clearTimeout(typingTimerRef.current)
            }
            typingTimerRef.current = window.setTimeout(() => {
                setTypingUserName('')
            }, TYPING_TIMEOUT_MS)
        })

        return () => {
            if (typingTimerRef.current !== null) {
                window.clearTimeout(typingTimerRef.current)
            }
            socket.disconnect()
            socketRef.current = null
        }
    }, [isAuthenticated, profile])

    // Entra na sala selecionada e carrega historico do Postgres
    useEffect(() => {
        if (!activeRoomId || !isSocketConnected) {
            return
        }

        const controller = new AbortController()
        setIsLoadingHistory(true)
        setChatError('')
        setTypingUserName('')
        setOnlineUsers([])

        socketRef.current?.emit('chat:join', { roomId: activeRoomId })

        const loadHistory = async () => {
            try {
                const history = await listCourseMessages(activeRoomId, controller.signal)
                if (!controller.signal.aborted) {
                    setMessages(history)
                }
            } catch (err: unknown) {
                if (!axios.isCancel(err) && !controller.signal.aborted) {
                    setChatError(getErrorMessage(err))
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoadingHistory(false)
                }
            }
        }

        void loadHistory()

        return () => {
            controller.abort()
        }
    }, [activeRoomId, isSocketConnected])

    // Rolagem automatica ao receber nova mensagem
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSelectRoom = (courseId: number) => {
        setActiveRoomId(courseId)
    }

    const handleDraftChange = (event: ChangeEvent<HTMLInputElement>) => {
        setDraftText(event.target.value)
        if (activeRoomId && socketRef.current?.connected) {
            socketRef.current.emit('chat:typing', { roomId: activeRoomId })
        }
    }

    const handleSendMessage = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const text = draftText.trim()
        if (!text || !activeRoomId || !socketRef.current?.connected) {
            return
        }

        socketRef.current.emit('chat:message', { roomId: activeRoomId, text })
        setDraftText('')
    }

    if (!isAuthenticated) {
        return null
    }

    const enrolledCourses = profile?.courses ?? []
    const activeCourse = enrolledCourses.find((course) => course.id === activeRoomId) ?? null
    const connectionBadgeClass = isSocketConnected
        ? 'badge badge--mono badge--success'
        : 'badge badge--mono badge--warning'

    return (
        <Header activePage="chat">
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Chat da Sala</h1>
                        <p className="page-subtitle">
                            Converse em tempo real com os colegas matriculados nas suas turmas.
                        </p>
                    </div>
                    <span className={connectionBadgeClass}>
                        <span className="badge__dot" aria-hidden="true" />
                        {isSocketConnected ? 'Conectado' : 'Desconectado'}
                    </span>
                </div>

                <StatusFeedback
                    isLoading={isLoadingProfile}
                    error={profileError}
                    isEmpty={!isLoadingProfile && !profileError && enrolledCourses.length === 0}
                    emptyMessage="Você não está matriculado em nenhum curso. Acesse Matrícula para entrar em uma sala."
                />

                {!isLoadingProfile && !profileError && enrolledCourses.length > 0 && (
                    <div className="chat-grid">
                        <aside className="panel" aria-label="Salas disponíveis e usuários online">
                            <h2 className="section-heading">Minhas salas</h2>
                            <div className="room-list">
                                {enrolledCourses.map((course) => {
                                    const isActive = course.id === activeRoomId
                                    const btnClass = isActive
                                        ? 'room-btn room-btn--active'
                                        : 'room-btn'
                                    return (
                                        <button
                                            key={course.id}
                                            type="button"
                                            className={btnClass}
                                            onClick={() => handleSelectRoom(course.id)}
                                        >
                                            <span className="mono">#{course.id}</span>
                                            <span>{course.name}</span>
                                        </button>
                                    )
                                })}
                            </div>

                            <div className="online-section">
                                <h2 className="section-heading">Online ({onlineUsers.length})</h2>
                                <ul className="online-list">
                                    {onlineUsers.map((user) => (
                                        <li key={user.userId}>
                                            <span className="online-dot" aria-hidden="true" />
                                            <span>{user.userName}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </aside>

                        <section className="panel chat-panel" aria-label="Mensagens da sala">
                            <div className="chat-panel__header">
                                <h2 className="section-heading" style={{ marginBottom: 0 }}>
                                    {activeCourse ? activeCourse.name : 'Selecione uma sala'}
                                </h2>
                                {activeCourse && (
                                    <span className="badge badge--mono">
                                        Sala #{activeCourse.id}
                                    </span>
                                )}
                            </div>

                            {chatError && (
                                <div style={{ padding: '0.75rem 1.25rem 0' }}>
                                    <div className="alert alert--error" role="alert">
                                        {chatError}
                                    </div>
                                </div>
                            )}

                            <div className="chat-log" aria-live="polite">
                                {isLoadingHistory && (
                                    <div className="field__hint">Carregando histórico...</div>
                                )}

                                {!isLoadingHistory && messages.length === 0 && (
                                    <div className="field__hint">
                                        Nenhuma mensagem nesta sala ainda. Envie a primeira!
                                    </div>
                                )}

                                {messages.map((msg, index) => {
                                    const isOwn = profile?.id === msg.userId
                                    const itemClass = isOwn
                                        ? 'chat-item chat-item--own'
                                        : 'chat-item'
                                    return (
                                        <article
                                            key={msg.id ?? `${msg.createdAt}-${index}`}
                                            className={itemClass}
                                        >
                                            <div className="chat-item__header">
                                                <strong>
                                                    {msg.userName ?? `Usuário #${msg.userId}`}
                                                </strong>
                                                <span className="mono">
                                                    {formatTime(msg.createdAt)}
                                                </span>
                                            </div>
                                            <p className="chat-item__body">{msg.text}</p>
                                        </article>
                                    )
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="chat-footer">
                                <div className="typing-indicator" aria-live="polite">
                                    {typingUserName ? `${typingUserName} está digitando…` : ''}
                                </div>

                                <form className="chat-compose" onSubmit={handleSendMessage}>
                                    <label className="sr-only" htmlFor="chat-input">
                                        Mensagem
                                    </label>
                                    <input
                                        id="chat-input"
                                        type="text"
                                        className="field__input"
                                        placeholder="Escreva sua mensagem na sala..."
                                        value={draftText}
                                        onChange={handleDraftChange}
                                        disabled={!isSocketConnected || !activeRoomId}
                                    />
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={
                                            !isSocketConnected || !activeRoomId || !draftText.trim()
                                        }
                                    >
                                        <SendIcon size={16} />
                                        <span>Enviar</span>
                                    </button>
                                </form>
                            </div>
                        </section>
                    </div>
                )}
            </main>
        </Header>
    )
}

const container = document.getElementById('root')
if (container) {
    createRoot(container).render(
        <StrictMode>
            <ChatPage />
        </StrictMode>
    )
}
