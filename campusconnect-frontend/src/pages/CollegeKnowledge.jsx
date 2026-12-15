import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './CollegeKnowledge.css'

function CollegeKnowledge() {
    const navigate = useNavigate()

    const [documents, setDocuments] = useState([])

    const [loading, setLoading] = useState(true)
    const [savingText, setSavingText] = useState(false)
    const [uploadingPdf, setUploadingPdf] = useState(false)
    const [deletingId, setDeletingId] = useState(null)

    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')

    const [textForm, setTextForm] = useState({
        title: '',
        content: '',
        category: 'college',
        source: 'college-portal',
        visibility: 'PRIVATE',
    })

    const [pdfForm, setPdfForm] = useState({
        category: 'college',
        source: 'college-pdf',
        visibility: 'PRIVATE',
        file: null,
    })

    useEffect(() => {
        fetchDocuments()
    }, [])

    const fetchDocuments = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get('/api/rag/documents')

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.content || response.data.documents || []

            setDocuments(data)
        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Unable to load knowledge documents.'
            )
        } finally {
            setLoading(false)
        }
    }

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

        setSuccess('')
        setError('')

        if (!textForm.title.trim()) {
            setError('Title is required.')
            return
        }

        if (!textForm.content.trim()) {
            setError('Knowledge content is required.')
            return
        }

        try {
            setSavingText(true)

            const payload = {
                title: textForm.title.trim(),
                content: textForm.content.trim(),
                category: textForm.category,
                source: textForm.source,
                ownerType: 'COLLEGE',
                ownerId: localStorage.getItem('userId')
                    ? Number(localStorage.getItem('userId'))
                    : null,
                visibility: textForm.visibility,
            }

            await api.post('/api/rag/knowledge', payload)

            setSuccess('Knowledge added successfully.')

            setTextForm({
                title: '',
                content: '',
                category: 'college',
                source: 'college-portal',
                visibility: 'PRIVATE',
            })

            fetchDocuments()
        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Unable to add knowledge.'
            )
        } finally {
            setSavingText(false)
        }
    }

    const uploadPdf = async (e) => {
        e.preventDefault()

        setSuccess('')
        setError('')

        if (!pdfForm.file) {
            setError('Please select a PDF file.')
            return
        }

        if (
            !pdfForm.file.name
                .toLowerCase()
                .endsWith('.pdf')
        ) {
            setError('Only PDF files are supported.')
            return
        }

        try {
            setUploadingPdf(true)

            const formData = new FormData()

            formData.append('file', pdfForm.file)
            formData.append('category', pdfForm.category)
            formData.append('source', pdfForm.source)
            formData.append('ownerType', 'COLLEGE')

            const userId = localStorage.getItem('userId')

            if (userId) {
                formData.append(
                    'ownerId',
                    userId
                )
            }

            formData.append(
                'visibility',
                pdfForm.visibility
            )

            await api.post(
                '/api/rag/knowledge/upload',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            )

            setSuccess('PDF uploaded successfully.')

            setPdfForm({
                category: 'college',
                source: 'college-pdf',
                visibility: 'PRIVATE',
                file: null,
            })

            const fileInput =
                document.getElementById('college-pdf-input')

            if (fileInput) {
                fileInput.value = ''
            }

            fetchDocuments()
        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Unable to upload PDF.'
            )
        } finally {
            setUploadingPdf(false)
        }
    }

    const deleteDocument = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this document?'
        )

        if (!confirmed) return

        try {
            setDeletingId(id)
            setSuccess('')
            setError('')

            await api.delete(
                `/api/rag/documents/${id}`
            )

            setSuccess('Document deleted successfully.')

            setDocuments((prev) =>
                prev.filter((document) => {
                    const documentId =
                        document.id ||
                        document.documentId

                    return documentId !== id
                })
            )
        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Unable to delete document.'
            )
        } finally {
            setDeletingId(null)
        }
    }

    const getDocumentId = (document) => {
        return (
            document.id ||
            document.documentId ||
            document.knowledgeDocumentId
        )
    }

    const getTitle = (document) => {
        return (
            document.title ||
            document.fileName ||
            document.name ||
            'Untitled Document'
        )
    }

    const getCategory = (document) => {
        return (
            document.category ||
            document.metadata?.category ||
            'general'
        )
    }

    const getSource = (document) => {
        return (
            document.source ||
            document.metadata?.source ||
            'unknown'
        )
    }

    const getVisibility = (document) => {
        return (
            document.visibility ||
            document.metadata?.visibility ||
            'PRIVATE'
        )
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('role')
        localStorage.removeItem('userId')
        localStorage.removeItem('name')
        localStorage.removeItem('email')

        navigate('/login')
    }

    return (
        <div className="college-knowledge-page">

            {/* NAVBAR */}

            <nav className="college-knowledge-navbar">

                <div>
                    <h2>CampusConnect</h2>
                    <span>College Portal</span>
                </div>

                <div className="knowledge-nav-actions">

                    <button
                        onClick={() =>
                            navigate('/college/dashboard')
                        }
                        className="knowledge-dashboard-btn"
                    >
                        ← Dashboard
                    </button>

                    <button
                        onClick={fetchDocuments}
                        className="knowledge-refresh-btn"
                    >
                        ↻ Refresh
                    </button>

                    <button
                        onClick={handleLogout}
                        className="knowledge-logout-btn"
                    >
                        Logout
                    </button>

                </div>

            </nav>

            <main className="college-knowledge-content">

                {/* HEADER */}

                <header className="knowledge-header">

                    <div>

                        <p>AI KNOWLEDGE CENTER</p>

                        <h1>Knowledge Management</h1>

                        <span>
              Add college information that can be used
              by the CampusConnect AI knowledge system.
            </span>

                    </div>

                    <div className="knowledge-count">

                        <strong>
                            {documents.length}
                        </strong>

                        <span>
              Documents
            </span>

                    </div>

                </header>

                {success && (
                    <div className="knowledge-success">
                        ✅ {success}
                    </div>
                )}

                {error && (
                    <div className="knowledge-error">
                        ⚠️ {error}
                    </div>
                )}

                {/* ADD TEXT */}

                <section className="knowledge-section">

                    <div className="knowledge-section-heading">

                        <div className="knowledge-section-icon">
                            ✍️
                        </div>

                        <div>
                            <h2>
                                Add Text Knowledge
                            </h2>

                            <p>
                                Add college information, admission rules,
                                facilities, programs, or other useful content.
                            </p>
                        </div>

                    </div>

                    <form
                        className="knowledge-text-form"
                        onSubmit={addTextKnowledge}
                    >

                        <div className="knowledge-form-group">

                            <label>
                                Title
                            </label>

                            <input
                                type="text"
                                name="title"
                                value={textForm.title}
                                onChange={handleTextChange}
                                placeholder="e.g. B.Tech Admission Information"
                            />

                        </div>

                        <div className="knowledge-form-group">

                            <label>
                                Category
                            </label>

                            <select
                                name="category"
                                value={textForm.category}
                                onChange={handleTextChange}
                            >
                                <option value="college">
                                    College
                                </option>

                                <option value="admission">
                                    Admission
                                </option>

                                <option value="course">
                                    Course
                                </option>

                                <option value="facilities">
                                    Facilities
                                </option>

                                <option value="general">
                                    General
                                </option>
                            </select>

                        </div>

                        <div className="knowledge-form-group full-width">

                            <label>
                                Content
                            </label>

                            <textarea
                                name="content"
                                value={textForm.content}
                                onChange={handleTextChange}
                                rows="7"
                                placeholder="Enter the knowledge content here..."
                            />

                        </div>

                        <div className="knowledge-form-group">

                            <label>
                                Source
                            </label>

                            <input
                                type="text"
                                name="source"
                                value={textForm.source}
                                onChange={handleTextChange}
                            />

                        </div>

                        <div className="knowledge-form-group">

                            <label>
                                Visibility
                            </label>

                            <select
                                name="visibility"
                                value={textForm.visibility}
                                onChange={handleTextChange}
                            >
                                <option value="PRIVATE">
                                    Private
                                </option>

                                <option value="PUBLIC">
                                    Public
                                </option>
                            </select>

                        </div>

                        <div className="knowledge-submit-row">

                            <button
                                type="submit"
                                disabled={savingText}
                                className="add-knowledge-btn"
                            >
                                {savingText
                                    ? 'Adding...'
                                    : '+ Add Knowledge'}
                            </button>

                        </div>

                    </form>

                </section>

                {/* PDF UPLOAD */}

                <section className="knowledge-section">

                    <div className="knowledge-section-heading">

                        <div className="knowledge-section-icon">
                            📄
                        </div>

                        <div>

                            <h2>
                                Upload PDF
                            </h2>

                            <p>
                                Upload a college document such as syllabus,
                                admission brochure, or course information.
                            </p>

                        </div>

                    </div>

                    <form
                        className="pdf-upload-form"
                        onSubmit={uploadPdf}
                    >

                        <div className="pdf-input-area">

                            <label
                                htmlFor="college-pdf-input"
                                className="pdf-file-label"
                            >

                <span className="pdf-upload-icon">
                  📤
                </span>

                                <strong>
                                    Select PDF
                                </strong>

                                <small>
                                    Only PDF files are supported
                                </small>

                            </label>

                            <input
                                id="college-pdf-input"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={handlePdfChange}
                            />

                            {pdfForm.file && (
                                <div className="selected-file">
                                    📎 {pdfForm.file.name}
                                </div>
                            )}

                        </div>

                        <div className="pdf-options">

                            <div className="knowledge-form-group">

                                <label>
                                    Category
                                </label>

                                <select
                                    value={pdfForm.category}
                                    onChange={(e) =>
                                        setPdfForm((prev) => ({
                                            ...prev,
                                            category: e.target.value,
                                        }))
                                    }
                                >
                                    <option value="college">
                                        College
                                    </option>

                                    <option value="admission">
                                        Admission
                                    </option>

                                    <option value="course">
                                        Course
                                    </option>

                                    <option value="general">
                                        General
                                    </option>
                                </select>

                            </div>

                            <div className="knowledge-form-group">

                                <label>
                                    Source
                                </label>

                                <input
                                    type="text"
                                    value={pdfForm.source}
                                    onChange={(e) =>
                                        setPdfForm((prev) => ({
                                            ...prev,
                                            source: e.target.value,
                                        }))
                                    }
                                />

                            </div>

                            <div className="knowledge-form-group">

                                <label>
                                    Visibility
                                </label>

                                <select
                                    value={pdfForm.visibility}
                                    onChange={(e) =>
                                        setPdfForm((prev) => ({
                                            ...prev,
                                            visibility: e.target.value,
                                        }))
                                    }
                                >
                                    <option value="PRIVATE">
                                        Private
                                    </option>

                                    <option value="PUBLIC">
                                        Public
                                    </option>
                                </select>

                            </div>

                        </div>

                        <div className="knowledge-submit-row">

                            <button
                                type="submit"
                                disabled={uploadingPdf}
                                className="upload-pdf-btn"
                            >
                                {uploadingPdf
                                    ? 'Uploading...'
                                    : '⬆ Upload PDF'}
                            </button>

                        </div>

                    </form>

                </section>

                {/* DOCUMENTS */}

                <section className="knowledge-documents-section">

                    <div className="documents-heading">

                        <div>
                            <h2>
                                Knowledge Documents
                            </h2>

                            <p>
                                Documents currently available in the knowledge center.
                            </p>
                        </div>

                    </div>

                    {loading ? (

                        <div className="knowledge-loading">
                            Loading documents...
                        </div>

                    ) : documents.length === 0 ? (

                        <div className="knowledge-empty">

                            <div>
                                🧠
                            </div>

                            <h3>
                                No Knowledge Documents
                            </h3>

                            <p>
                                Add text knowledge or upload a PDF to get started.
                            </p>

                        </div>

                    ) : (

                        <div className="documents-grid">

                            {documents.map((document, index) => {

                                const id = getDocumentId(document)

                                return (
                                    <div
                                        className="knowledge-document-card"
                                        key={id || index}
                                    >

                                        <div className="document-card-top">

                                            <div className="document-type-icon">
                                                {document.fileName ||
                                                document.fileType === 'PDF'
                                                    ? '📄'
                                                    : '📝'}
                                            </div>

                                            <span
                                                className={
                                                    `document-visibility ${
                                                        getVisibility(document)
                                                            .toUpperCase() === 'PUBLIC'
                                                            ? 'public-document'
                                                            : 'private-document'
                                                    }`
                                                }
                                            >
                        {getVisibility(document)}
                      </span>

                                        </div>

                                        <h3>
                                            {getTitle(document)}
                                        </h3>

                                        <div className="document-meta">

                      <span>
                        Category: {getCategory(document)}
                      </span>

                                            <span>
                        Source: {getSource(document)}
                      </span>

                                        </div>

                                        {document.content && (
                                            <p className="document-preview">
                                                {document.content.length > 180
                                                    ? `${document.content.substring(0, 180)}...`
                                                    : document.content}
                                            </p>
                                        )}

                                        {id && (
                                            <button
                                                className="delete-document-btn"
                                                disabled={deletingId === id}
                                                onClick={() =>
                                                    deleteDocument(id)
                                                }
                                            >
                                                {deletingId === id
                                                    ? 'Deleting...'
                                                    : '🗑 Delete'}
                                            </button>
                                        )}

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

export default CollegeKnowledge