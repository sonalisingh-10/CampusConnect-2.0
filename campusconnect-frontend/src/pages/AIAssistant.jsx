import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './AIAssistant.css'

function AIAssistant() {
    const navigate = useNavigate()
    const textareaRef = useRef(null)

    const userId = localStorage.getItem('userId')
    const userName = localStorage.getItem('name') || 'Student'

    const conversationId = `student-${userId}`

    const [messages, setMessages] = useState([
        {
            id: 'welcome',
            role: 'assistant',
            content:
                "Hi! I'm CampusConnect AI Assistant. Ask me about courses, colleges, admissions, placements, jobs, internships, or other CampusConnect information.",
            sources: [],
        },
    ])

    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const suggestions = [
        'What courses are available?',
        'How can I apply for admission?',
        'What jobs and internships are available?',
        'What documents are needed for admission?',
    ]

    const logout = () => {
        localStorage.clear()
        navigate('/login')
    }

    const normalizeSources = (data) => {
        const possibleSources =
            data?.sources ||
            data?.sourceDocuments ||
            data?.documents ||
            data?.citations ||
            data?.metadata?.sources ||
            []

        if (!Array.isArray(possibleSources)) {
            return []
        }

        return possibleSources.map((source, index) => {
            if (typeof source === 'string') {
                return {
                    id: index,
                    title: source,
                    category: '',
                    source: '',
                }
            }

            return {
                id: source.id ?? index,
                title:
                    source.title ||
                    source.fileName ||
                    source.name ||
                    'Knowledge Source',
                category: source.category || '',
                source: source.source || '',
            }
        })
    }

    const extractAnswer = (data) => {
        if (typeof data === 'string') {
            return data
        }

        return (
            data?.answer ||
            data?.response ||
            data?.message ||
            data?.content ||
            data?.text ||
            data?.result ||
            'I could not generate a response.'
        )
    }

    const sendMessage = async (textValue = message) => {
        const cleanMessage = textValue.trim()

        if (!cleanMessage || loading) {
            return
        }

        setError('')

        const userMessage = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: cleanMessage,
            sources: [],
        }

        setMessages((prev) => [...prev, userMessage])
        setMessage('')
        setLoading(true)

        try {
            const response = await api.post('/api/ai/chat', {
                conversationId,
                message: cleanMessage,
            })

            const data = response.data

            const assistantMessage = {
                id: `assistant-${Date.now()}`,
                role: 'assistant',
                content: extractAnswer(data),
                sources: normalizeSources(data),
            }

            setMessages((prev) => [...prev, assistantMessage])
        } catch (err) {
            console.error('AI chat error:', err)

            const errorMessage =
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Something went wrong while contacting the AI assistant.'

            setError(errorMessage)
        } finally {
            setLoading(false)

            setTimeout(() => {
                textareaRef.current?.focus()
            }, 50)
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        sendMessage()
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    const clearChat = () => {
        setMessages([
            {
                id: `welcome-${Date.now()}`,
                role: 'assistant',
                content:
                    "Chat cleared. Hi again! Ask me anything about CampusConnect.",
                sources: [],
            },
        ])

        setError('')
    }

    const hasConversation = useMemo(() => {
        return messages.some(
            (item) => item.role === 'user'
        )
    }, [messages])

    return (
        <div className="ai-page">
            <nav className="ai-navbar">
                <div className="ai-brand">
                    <div className="ai-brand-icon">CC</div>

                    <div>
                        <h2>CampusConnect</h2>
                        <p>AI Assistant</p>
                    </div>
                </div>

                <div className="ai-nav-actions">
                    <button
                        className="nav-btn"
                        onClick={() => navigate('/student/dashboard')}
                    >
                        ← Dashboard
                    </button>

                    {hasConversation && (
                        <button
                            className="clear-btn"
                            onClick={clearChat}
                        >
                            Clear Chat
                        </button>
                    )}

                    <button
                        className="logout-btn"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </div>
            </nav>

            <main className="ai-main">
                <aside className="ai-sidebar">
                    <div className="sidebar-profile">
                        <div className="profile-avatar">
                            {userName.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{userName}</strong>
                            <span>Student</span>
                        </div>
                    </div>

                    <div className="sidebar-section">
                        <h3>Ask CampusConnect AI</h3>

                        <p>
                            Get answers using available CampusConnect
                            academic, admission and recruitment knowledge.
                        </p>
                    </div>

                    <div className="sidebar-section">
                        <h3>Try asking</h3>

                        <div className="suggestion-list">
                            {suggestions.map((item) => (
                                <button
                                    key={item}
                                    onClick={() => sendMessage(item)}
                                    disabled={loading}
                                    className="suggestion-btn"
                                >
                                    <span>✦</span>
                                    {item}
                                </button>
                            ))}
                        </div>
                    </div>
                </aside>

                <section className="ai-chat-panel">
                    <div className="chat-header">
                        <div className="chat-title">
                            <div className="assistant-avatar">
                                AI
                            </div>

                            <div>
                                <h1>CampusConnect AI</h1>
                                <p>
                                    Academic, admission & recruitment assistant
                                </p>
                            </div>
                        </div>

                        <div className="online-status">
                            <span></span>
                            Assistant Ready
                        </div>
                    </div>

                    <div className="chat-messages">
                        {messages.map((item) => (
                            <div
                                key={item.id}
                                className={`message-row ${
                                    item.role === 'user'
                                        ? 'user-row'
                                        : 'assistant-row'
                                }`}
                            >
                                {item.role === 'assistant' && (
                                    <div className="message-avatar assistant-small">
                                        AI
                                    </div>
                                )}

                                <div
                                    className={`message-content ${
                                        item.role === 'user'
                                            ? 'user-message'
                                            : 'assistant-message'
                                    }`}
                                >
                                    <div className="message-text">
                                        {item.content}
                                    </div>

                                    {item.sources?.length > 0 && (
                                        <div className="sources-section">
                                            <div className="sources-heading">
                                                <span>📚</span>
                                                Sources
                                            </div>

                                            <div className="sources-list">
                                                {item.sources.map((source) => (
                                                    <div
                                                        className="source-card"
                                                        key={source.id}
                                                    >
                                                        <div className="source-icon">
                                                            📄
                                                        </div>

                                                        <div className="source-info">
                                                            <strong>
                                                                {source.title}
                                                            </strong>

                                                            {(source.category ||
                                                                source.source) && (
                                                                <span>
                                  {source.category &&
                                      source.category}

                                                                    {source.category &&
                                                                        source.source &&
                                                                        ' • '}

                                                                    {source.source &&
                                                                        source.source}
                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <span className="message-label">
                    {item.role === 'user'
                        ? 'You'
                        : 'CampusConnect AI'}
                  </span>
                                </div>

                                {item.role === 'user' && (
                                    <div className="message-avatar user-small">
                                        {userName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>
                        ))}

                        {loading && (
                            <div className="message-row assistant-row">
                                <div className="message-avatar assistant-small">
                                    AI
                                </div>

                                <div className="typing-message">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="chat-error">
                            <span>⚠</span>
                            {error}
                        </div>
                    )}

                    <form
                        className="chat-input-area"
                        onSubmit={handleSubmit}
                    >
                        <div className="input-wrapper">
              <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) =>
                      setMessage(e.target.value)
                  }
                  onKeyDown={handleKeyDown}
                  placeholder="Ask CampusConnect AI anything..."
                  rows="1"
                  disabled={loading}
              />

                            <span className="input-hint">
                Enter to send • Shift + Enter for new line
              </span>
                        </div>

                        <button
                            type="submit"
                            className="send-btn"
                            disabled={
                                loading || !message.trim()
                            }
                        >
                            {loading ? '...' : '➤'}
                        </button>
                    </form>

                    <div className="chat-footer">
                        AI responses are generated from available
                        CampusConnect knowledge and may require verification
                        against official information.
                    </div>
                </section>
            </main>
        </div>
    )
}

export default AIAssistant