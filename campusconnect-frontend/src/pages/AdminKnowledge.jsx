import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './AdminKnowledge.css'

function AdminKnowledge() {
    const navigate = useNavigate()

    const [documents, setDocuments] = useState([])
    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)
    const [deletingId, setDeletingId] = useState(null)
    const [loadingDemo, setLoadingDemo] = useState(false)

    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const [search, setSearch] = useState('')
    const [visibilityFilter, setVisibilityFilter] = useState('ALL')

    const [textForm, setTextForm] = useState({
        title: '',
        content: '',
        category: '',
        source: '',
        visibility: 'PUBLIC',
    })

    const [pdfForm, setPdfForm] = useState({
        file: null,
        category: '',
        source: '',
        visibility: 'PUBLIC',
    })

    const logout = () => {
        localStorage.clear()
        navigate('/login')
    }

    const loadDocuments = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await api.get('/api/ai/rag/documents')

            const data = Array.isArray(response.data)
                ? response.data
                : response.data?.documents ||
                response.data?.content ||
                response.data?.data ||
                []

            setDocuments(data)
        } catch (err) {
            console.error('Failed to load knowledge documents:', err)

            setDocuments([])

            setError(
                err.response?.data?.message ||
                'Knowledge documents could not be loaded.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadDocuments()
    }, [])

    const handleTextChange = (e) => {
        const { name, value } = e.target

        setTextForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handlePdfChange = (e) => {
        setPdfForm((prev) => ({
            ...prev,
            file: e.target.files?.[0] || null,
        }))
    }

    const addTextKnowledge = async (e) => {
        e.preventDefault()

        setMessage('')
        setError('')

        if (!textForm.title || !textForm.content) {
            setError('Title and content are required.')
            return
        }

        setUploading(true)

        try {
            await api.post('/api/ai/rag/knowledge', {
                title: textForm.title,
                content: textForm.content,
                category: textForm.category,
                source: textForm.source,
                ownerType: 'ADMIN',
                ownerId: Number(localStorage.getItem('userId')),
                visibility: textForm.visibility,
            })

            setMessage('Knowledge content added successfully.')

            setTextForm({
                title: '',
                content: '',
                category: '',
                source: '',
                visibility: 'PUBLIC',
            })

            await loadDocuments()
        } catch (err) {
            console.error('Add knowledge error:', err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Failed to add knowledge content.'
            )
        } finally {
            setUploading(false)
        }
    }

    const uploadPdf = async (e) => {
        e.preventDefault()

        setMessage('')
        setError('')

        if (!pdfForm.file) {
            setError('Please select a PDF file.')
            return
        }

        setUploading(true)

        try {
            const formData = new FormData()

            formData.append('file', pdfForm.file)
            formData.append('category', pdfForm.category)
            formData.append('source', pdfForm.source)
            formData.append('ownerType', 'ADMIN')
            formData.append(
                'ownerId',
                localStorage.getItem('userId') || ''
            )
            formData.append('visibility', pdfForm.visibility)

            await api.post('/api/ai/rag/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            })

            setMessage('PDF uploaded successfully.')

            setPdfForm({
                file: null,
                category: '',
                source: '',
                visibility: 'PUBLIC',
            })

            const fileInput = document.getElementById('admin-pdf-file')

            if (fileInput) {
                fileInput.value = ''
            }

            await loadDocuments()
        } catch (err) {
            console.error('PDF upload error:', err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Failed to upload PDF.'
            )
        } finally {
            setUploading(false)
        }
    }

    const deleteDocument = async (id) => {
        setMessage('')
        setError('')

        const confirmed = window.confirm(
            'Are you sure you want to delete this knowledge document?'
        )

        if (!confirmed) return

        setDeletingId(id)

        try {
            await api.delete(`/api/ai/rag/documents/${id}`)

            setMessage('Document deleted successfully.')

            setDocuments((prev) =>
                prev.filter((document) => document.id !== id)
            )
        } catch (err) {
            console.error('Delete document error:', err)

            setError(
                err.response?.data?.message ||
                'Failed to delete document.'
            )
        } finally {
            setDeletingId(null)
        }
    }

    const loadDemoData = async () => {
        setMessage('')
        setError('')
        setLoadingDemo(true)

        try {
            await api.post('/api/ai/rag/load-demo-data')

            setMessage('Demo knowledge data loaded successfully.')

            await loadDocuments()
        } catch (err) {
            console.error('Load demo data error:', err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Failed to load demo data.'
            )
        } finally {
            setLoadingDemo(false)
        }
    }

    const filteredDocuments = useMemo(() => {
        return documents.filter((document) => {
            const title = String(
                document.title ||
                document.fileName ||
                document.name ||
                ''
            ).toLowerCase()

            const category = String(
                document.category || ''
            ).toLowerCase()

            const source = String(
                document.source || ''
            ).toLowerCase()

            const visibility = String(
                document.visibility || ''
            ).toUpperCase()

            const searchText = search.toLowerCase()

            const matchesSearch =
                !searchText ||
                title.includes(searchText) ||
                category.includes(searchText) ||
                source.includes(searchText)

            const matchesVisibility =
                visibilityFilter === 'ALL' ||
                visibility === visibilityFilter

            return matchesSearch && matchesVisibility
        })
    }, [documents, search, visibilityFilter])

    const getDocumentType = (document) => {
        const fileName = String(
            document.fileName ||
            document.name ||
            document.title ||
            ''
        ).toLowerCase()

        if (fileName.endsWith('.pdf')) {
            return 'PDF'
        }

        return 'TEXT'
    }

    return (
        <div className="admin-knowledge-page">
            <nav className="admin-knowledge-navbar">
                <div className="admin-knowledge-brand">
                    <span className="admin-knowledge-logo">AI</span>

                    <div>
                        <h2>CampusConnect</h2>
                        <p>AI Knowledge Center</p>
                    </div>
                </div>

                <div className="admin-knowledge-nav-actions">
                    <button
                        className="back-btn"
                        onClick={() => navigate('/admin/dashboard')}
                    >
                        ← Dashboard
                    </button>

                    <button className="logout-btn" onClick={logout}>
                        Logout
                    </button>
                </div>
            </nav>

            <main className="admin-knowledge-container">
                <div className="page-heading">
                    <div>
                        <h1>AI Knowledge Center</h1>
                        <p>
                            Manage the knowledge used by CampusConnect's AI and
                            RAG system.
                        </p>
                    </div>

                    <button
                        className="demo-btn"
                        onClick={loadDemoData}
                        disabled={loadingDemo}
                    >
                        {loadingDemo ? 'Loading Demo...' : 'Load Demo Data'}
                    </button>
                </div>

                {message && (
                    <div className="success-message">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <section className="knowledge-summary">
                    <div className="summary-card">
                        <span>Total Documents</span>
                        <strong>{documents.length}</strong>
                        <small>Knowledge records</small>
                    </div>

                    <div className="summary-card">
                        <span>Public</span>
                        <strong>
                            {
                                documents.filter(
                                    (doc) =>
                                        String(doc.visibility || '').toUpperCase() ===
                                        'PUBLIC'
                                ).length
                            }
                        </strong>
                        <small>Available as public knowledge</small>
                    </div>

                    <div className="summary-card">
                        <span>Private</span>
                        <strong>
                            {
                                documents.filter(
                                    (doc) =>
                                        String(doc.visibility || '').toUpperCase() ===
                                        'PRIVATE'
                                ).length
                            }
                        </strong>
                        <small>Restricted knowledge records</small>
                    </div>
                </section>

                <section className="knowledge-input-grid">
                    <div className="knowledge-card">
                        <div className="section-header">
                            <h2>Add Text Knowledge</h2>
                            <p>
                                Add a direct text-based knowledge record to the
                                RAG system.
                            </p>
                        </div>

                        <form
                            className="knowledge-form"
                            onSubmit={addTextKnowledge}
                        >
                            <div className="form-group">
                                <label>Title</label>

                                <input
                                    type="text"
                                    name="title"
                                    value={textForm.title}
                                    onChange={handleTextChange}
                                    placeholder="Example: Campus Placement Guidelines"
                                />
                            </div>

                            <div className="form-group">
                                <label>Content</label>

                                <textarea
                                    name="content"
                                    value={textForm.content}
                                    onChange={handleTextChange}
                                    placeholder="Enter the knowledge content..."
                                    rows="8"
                                />
                            </div>

                            <div className="two-column">
                                <div className="form-group">
                                    <label>Category</label>

                                    <input
                                        type="text"
                                        name="category"
                                        value={textForm.category}
                                        onChange={handleTextChange}
                                        placeholder="Placement / Admission / Academic"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Source</label>

                                    <input
                                        type="text"
                                        name="source"
                                        value={textForm.source}
                                        onChange={handleTextChange}
                                        placeholder="Official Notice / Admin"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Visibility</label>

                                <select
                                    name="visibility"
                                    value={textForm.visibility}
                                    onChange={handleTextChange}
                                >
                                    <option value="PUBLIC">PUBLIC</option>
                                    <option value="PRIVATE">PRIVATE</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="primary-btn"
                                disabled={uploading}
                            >
                                {uploading
                                    ? 'Adding...'
                                    : 'Add Knowledge'}
                            </button>
                        </form>
                    </div>

                    <div className="knowledge-card">
                        <div className="section-header">
                            <h2>Upload PDF</h2>
                            <p>
                                Upload official documents for PDF-based knowledge
                                ingestion.
                            </p>
                        </div>

                        <form
                            className="knowledge-form"
                            onSubmit={uploadPdf}
                        >
                            <div className="pdf-dropzone">
                                <div className="pdf-icon">PDF</div>

                                <h3>
                                    {pdfForm.file
                                        ? pdfForm.file.name
                                        : 'Choose a PDF file'}
                                </h3>

                                <p>
                                    Select an official document to add it to the
                                    knowledge base.
                                </p>

                                <label
                                    htmlFor="admin-pdf-file"
                                    className="file-select-btn"
                                >
                                    Select PDF
                                </label>

                                <input
                                    id="admin-pdf-file"
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    onChange={handlePdfChange}
                                    hidden
                                />
                            </div>

                            <div className="two-column">
                                <div className="form-group">
                                    <label>Category</label>

                                    <input
                                        type="text"
                                        value={pdfForm.category}
                                        onChange={(e) =>
                                            setPdfForm((prev) => ({
                                                ...prev,
                                                category: e.target.value,
                                            }))
                                        }
                                        placeholder="Academic / Placement"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Source</label>

                                    <input
                                        type="text"
                                        value={pdfForm.source}
                                        onChange={(e) =>
                                            setPdfForm((prev) => ({
                                                ...prev,
                                                source: e.target.value,
                                            }))
                                        }
                                        placeholder="University / Department"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Visibility</label>

                                <select
                                    value={pdfForm.visibility}
                                    onChange={(e) =>
                                        setPdfForm((prev) => ({
                                            ...prev,
                                            visibility: e.target.value,
                                        }))
                                    }
                                >
                                    <option value="PUBLIC">PUBLIC</option>
                                    <option value="PRIVATE">PRIVATE</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="primary-btn"
                                disabled={uploading}
                            >
                                {uploading
                                    ? 'Uploading...'
                                    : 'Upload PDF'}
                            </button>
                        </form>
                    </div>
                </section>

                <section className="knowledge-list-card">
                    <div className="list-header">
                        <div>
                            <h2>Knowledge Documents</h2>
                            <p>
                                Manage documents currently registered in the
                                knowledge base.
                            </p>
                        </div>

                        <button
                            className="refresh-btn"
                            onClick={loadDocuments}
                            disabled={loading}
                        >
                            {loading ? 'Loading...' : '↻ Refresh'}
                        </button>
                    </div>

                    <div className="filter-row">
                        <input
                            className="search-input"
                            type="text"
                            placeholder="Search title, category or source..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            className="visibility-filter"
                            value={visibilityFilter}
                            onChange={(e) =>
                                setVisibilityFilter(e.target.value)
                            }
                        >
                            <option value="ALL">All Visibility</option>
                            <option value="PUBLIC">Public</option>
                            <option value="PRIVATE">Private</option>
                        </select>
                    </div>

                    {loading ? (
                        <div className="empty-state">
                            <p>Loading knowledge documents...</p>
                        </div>
                    ) : filteredDocuments.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">🧠</div>

                            <h3>No knowledge documents found</h3>

                            <p>
                                Add text knowledge or upload a PDF to populate the
                                knowledge center.
                            </p>
                        </div>
                    ) : (
                        <div className="documents-grid">
                            {filteredDocuments.map((document, index) => {
                                const id = document.id ?? index

                                return (
                                    <div
                                        className="document-card"
                                        key={id}
                                    >
                                        <div className="document-top">
                      <span className="document-type">
                        {getDocumentType(document)}
                      </span>

                                            <span
                                                className={`visibility-badge ${
                                                    String(
                                                        document.visibility || ''
                                                    ).toLowerCase()
                                                }`}
                                            >
                        {document.visibility || 'PRIVATE'}
                      </span>
                                        </div>

                                        <h3>
                                            {document.title ||
                                                document.fileName ||
                                                document.name ||
                                                'Untitled Document'}
                                        </h3>

                                        <div className="document-meta">
                                            <div>
                                                <span>Category</span>
                                                <strong>
                                                    {document.category || '-'}
                                                </strong>
                                            </div>

                                            <div>
                                                <span>Source</span>
                                                <strong>
                                                    {document.source || '-'}
                                                </strong>
                                            </div>
                                        </div>

                                        <div className="document-footer">
                      <span>
                        ID: {document.id ?? '-'}
                      </span>

                                            <button
                                                className="delete-btn"
                                                onClick={() =>
                                                    deleteDocument(document.id)
                                                }
                                                disabled={
                                                    deletingId === document.id ||
                                                    document.id == null
                                                }
                                            >
                                                {deletingId === document.id
                                                    ? 'Deleting...'
                                                    : 'Delete'}
                                            </button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </section>
            </main>
        </div>
    )
}

export default AdminKnowledge