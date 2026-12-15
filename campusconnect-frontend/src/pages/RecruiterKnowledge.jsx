import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './RecruiterKnowledge.css'

function RecruiterKnowledge() {
    const navigate = useNavigate()

    const ownerId = Number(
        localStorage.getItem('userId')
    )

    const [documents, setDocuments] = useState([])

    const [textForm, setTextForm] = useState({
        title: '',
        content: '',
        category: 'recruitment',
        source: '',
        visibility: 'PRIVATE',
    })

    const [pdfForm, setPdfForm] = useState({
        file: null,
        category: 'recruitment',
        source: '',
        visibility: 'PRIVATE',
    })

    const [loadingDocuments, setLoadingDocuments] =
        useState(true)

    const [savingText, setSavingText] =
        useState(false)

    const [uploadingPdf, setUploadingPdf] =
        useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        loadDocuments()
    }, [])

    const loadDocuments = async () => {
        try {
            setLoadingDocuments(true)
            setError('')

            const response = await api.get(
                '/api/rag/documents'
            )

            const data = Array.isArray(response.data)
                ? response.data
                : response.data?.content ||
                response.data?.documents ||
                []

            setDocuments(data)

        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                'Unable to load knowledge documents.'
            )
        } finally {
            setLoadingDocuments(false)
        }
    }

    const getValue = (
        item,
        fields,
        fallback = ''
    ) => {
        for (const field of fields) {
            if (
                item?.[field] !== undefined &&
                item?.[field] !== null &&
                String(item[field]).trim() !== ''
            ) {
                return item[field]
            }
        }

        return fallback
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

    const submitTextKnowledge = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

        if (!textForm.title.trim()) {
            setError('Knowledge title is required.')
            return
        }

        if (!textForm.content.trim()) {
            setError('Knowledge content is required.')
            return
        }

        try {
            setSavingText(true)

            await api.post('/api/rag/knowledge', {
                title: textForm.title.trim(),
                content: textForm.content.trim(),
                category: textForm.category,
                source:
                    textForm.source.trim() || 'recruiter-manual',
                ownerType: 'RECRUITER',
                ownerId,
                visibility: textForm.visibility,
            })

            setSuccess(
                'Knowledge added successfully.'
            )

            setTextForm({
                title: '',
                content: '',
                category: 'recruitment',
                source: '',
                visibility: 'PRIVATE',
            })

            loadDocuments()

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

    const submitPdfKnowledge = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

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

            formData.append(
                'file',
                pdfForm.file
            )

            formData.append(
                'category',
                pdfForm.category
            )

            formData.append(
                'source',
                pdfForm.source.trim() ||
                pdfForm.file.name
            )

            formData.append(
                'ownerType',
                'RECRUITER'
            )

            formData.append(
                'ownerId',
                String(ownerId)
            )

            formData.append(
                'visibility',
                pdfForm.visibility
            )

            await api.post(
                '/api/rag/knowledge/upload',
                formData,
                {
                    headers: {
                        'Content-Type':
                            'multipart/form-data',
                    },
                }
            )

            setSuccess(
                'PDF uploaded to knowledge base successfully.'
            )

            setPdfForm({
                file: null,
                category: 'recruitment',
                source: '',
                visibility: 'PRIVATE',
            })

            const fileInput =
                document.getElementById(
                    'recruiter-knowledge-pdf'
                )

            if (fileInput) {
                fileInput.value = ''
            }

            loadDocuments()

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
        const confirmed =
            window.confirm(
                'Delete this knowledge document?'
            )

        if (!confirmed) {
            return
        }

        try {
            setError('')
            setSuccess('')

            await api.delete(
                `/api/rag/documents/${id}`
            )

            setSuccess(
                'Knowledge document deleted.'
            )

            loadDocuments()

        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Unable to delete document.'
            )
        }
    }

    return (
        <div className="recruiter-knowledge-page">

            {/* NAVBAR */}
            <header className="recruiter-knowledge-navbar">

                <div
                    className="recruiter-knowledge-brand"
                    onClick={() =>
                        navigate('/recruiter/dashboard')
                    }
                >
                    <div className="recruiter-knowledge-brand-icon">
                        CC
                    </div>

                    <div>
                        <h2>CampusConnect</h2>
                        <span>Recruiter Portal</span>
                    </div>
                </div>

                <button
                    className="knowledge-dashboard-btn"
                    onClick={() =>
                        navigate('/recruiter/dashboard')
                    }
                >
                    ← Dashboard
                </button>

            </header>

            {/* MAIN */}
            <main className="recruiter-knowledge-main">

                <div className="knowledge-page-heading">

                    <p>AI KNOWLEDGE CENTER</p>

                    <h1>
                        Recruiter Knowledge Base
                    </h1>

                    <span>
            Add company and recruitment information
            that can be used by the AI knowledge layer.
          </span>

                </div>

                {error && (
                    <div className="knowledge-error">
                        ⚠️ {error}
                    </div>
                )}

                {success && (
                    <div className="knowledge-success">
                        ✅ {success}
                    </div>
                )}

                {/* UPLOAD AREA */}
                <section className="knowledge-upload-grid">

                    {/* TEXT */}
                    <div className="knowledge-form-card">

                        <div className="knowledge-card-header">

                            <div className="knowledge-card-icon">
                                📝
                            </div>

                            <div>
                                <h2>
                                    Add Text Knowledge
                                </h2>

                                <p>
                                    Add hiring information manually.
                                </p>
                            </div>

                        </div>

                        <form onSubmit={submitTextKnowledge}>

                            <div className="knowledge-field">

                                <label>
                                    Title
                                </label>

                                <input
                                    type="text"
                                    name="title"
                                    value={textForm.title}
                                    onChange={handleTextChange}
                                    placeholder="e.g. Company Hiring Process"
                                />

                            </div>

                            <div className="knowledge-field">

                                <label>
                                    Category
                                </label>

                                <select
                                    name="category"
                                    value={textForm.category}
                                    onChange={handleTextChange}
                                >
                                    <option value="recruitment">
                                        Recruitment
                                    </option>

                                    <option value="company">
                                        Company
                                    </option>

                                    <option value="jobs">
                                        Jobs
                                    </option>

                                    <option value="hiring">
                                        Hiring Process
                                    </option>

                                    <option value="general">
                                        General
                                    </option>
                                </select>

                            </div>

                            <div className="knowledge-field">

                                <label>
                                    Source
                                </label>

                                <input
                                    type="text"
                                    name="source"
                                    value={textForm.source}
                                    onChange={handleTextChange}
                                    placeholder="Optional source name"
                                />

                            </div>

                            <div className="knowledge-field">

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

                            <div className="knowledge-field">

                                <label>
                                    Content
                                </label>

                                <textarea
                                    name="content"
                                    value={textForm.content}
                                    onChange={handleTextChange}
                                    placeholder="Enter company, recruitment or job-related information..."
                                    rows="8"
                                />

                            </div>

                            <button
                                type="submit"
                                className="knowledge-primary-btn"
                                disabled={savingText}
                            >
                                {savingText
                                    ? 'Adding...'
                                    : '+ Add Knowledge'}
                            </button>

                        </form>

                    </div>


                    {/* PDF */}
                    <div className="knowledge-form-card">

                        <div className="knowledge-card-header">

                            <div className="knowledge-card-icon pdf-icon">
                                📄
                            </div>

                            <div>
                                <h2>
                                    Upload PDF
                                </h2>

                                <p>
                                    Add recruitment documents to RAG.
                                </p>
                            </div>

                        </div>

                        <form onSubmit={submitPdfKnowledge}>

                            <div className="knowledge-field">

                                <label>
                                    PDF Document
                                </label>

                                <input
                                    id="recruiter-knowledge-pdf"
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    onChange={handlePdfChange}
                                />

                            </div>

                            {pdfForm.file && (
                                <div className="selected-pdf">
                                    📎 {pdfForm.file.name}
                                </div>
                            )}

                            <div className="knowledge-field">

                                <label>
                                    Category
                                </label>

                                <select
                                    value={pdfForm.category}
                                    onChange={(e) =>
                                        setPdfForm((prev) => ({
                                            ...prev,
                                            category:
                                            e.target.value,
                                        }))
                                    }
                                >
                                    <option value="recruitment">
                                        Recruitment
                                    </option>

                                    <option value="company">
                                        Company
                                    </option>

                                    <option value="jobs">
                                        Jobs
                                    </option>

                                    <option value="hiring">
                                        Hiring Process
                                    </option>

                                    <option value="general">
                                        General
                                    </option>
                                </select>

                            </div>

                            <div className="knowledge-field">

                                <label>
                                    Source
                                </label>

                                <input
                                    type="text"
                                    value={pdfForm.source}
                                    onChange={(e) =>
                                        setPdfForm((prev) => ({
                                            ...prev,
                                            source:
                                            e.target.value,
                                        }))
                                    }
                                    placeholder="Optional source name"
                                />

                            </div>

                            <div className="knowledge-field">

                                <label>
                                    Visibility
                                </label>

                                <select
                                    value={pdfForm.visibility}
                                    onChange={(e) =>
                                        setPdfForm((prev) => ({
                                            ...prev,
                                            visibility:
                                            e.target.value,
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

                            <div className="pdf-info-box">
                                <strong>
                                    PDF Processing
                                </strong>

                                <p>
                                    The backend extracts the PDF text,
                                    splits it into chunks and stores it
                                    in the vector knowledge layer.
                                </p>
                            </div>

                            <button
                                type="submit"
                                className="knowledge-secondary-btn"
                                disabled={uploadingPdf}
                            >
                                {uploadingPdf
                                    ? 'Uploading...'
                                    : '↑ Upload PDF'}
                            </button>

                        </form>

                    </div>

                </section>


                {/* DOCUMENTS */}
                <section className="knowledge-documents-section">

                    <div className="knowledge-documents-heading">

                        <div>
                            <h2>
                                My Knowledge Documents
                            </h2>

                            <p>
                                Documents added by this recruiter.
                            </p>
                        </div>

                        <span className="documents-count">
              {documents.length} Documents
            </span>

                    </div>


                    {loadingDocuments ? (
                        <div className="knowledge-empty">

                            <div className="knowledge-loader"></div>

                            <p>
                                Loading documents...
                            </p>

                        </div>
                    ) : documents.length === 0 ? (
                        <div className="knowledge-empty">

                            <div className="knowledge-empty-icon">
                                📚
                            </div>

                            <h3>
                                No knowledge documents yet
                            </h3>

                            <p>
                                Add recruitment knowledge or upload
                                a PDF to build your knowledge base.
                            </p>

                        </div>
                    ) : (
                        <div className="knowledge-document-list">

                            {documents.map(
                                (document, index) => {

                                    const id = getValue(
                                        document,
                                        ['id', 'documentId'],
                                        index
                                    )

                                    const title = getValue(
                                        document,
                                        [
                                            'title',
                                            'name',
                                            'fileName',
                                        ],
                                        'Untitled Document'
                                    )

                                    const category = getValue(
                                        document,
                                        ['category'],
                                        'general'
                                    )

                                    const source = getValue(
                                        document,
                                        ['source'],
                                        'manual'
                                    )

                                    const visibility = getValue(
                                        document,
                                        ['visibility'],
                                        'PRIVATE'
                                    )

                                    return (
                                        <article
                                            className="knowledge-document-card"
                                            key={id}
                                        >

                                            <div className="document-main">

                                                <div className="document-icon">
                                                    {String(title)
                                                        .toLowerCase()
                                                        .endsWith('.pdf')
                                                        ? '📄'
                                                        : '📝'}
                                                </div>

                                                <div>

                                                    <h3>
                                                        {title}
                                                    </h3>

                                                    <div className="document-meta">

                            <span>
                              {category}
                            </span>

                                                        <span>
                              {source}
                            </span>

                                                        <span>
                              {String(
                                  visibility
                              ).toUpperCase()}
                            </span>

                                                    </div>

                                                </div>

                                            </div>

                                            <button
                                                className="document-delete-btn"
                                                onClick={() =>
                                                    deleteDocument(id)
                                                }
                                            >
                                                Delete
                                            </button>

                                        </article>
                                    )
                                }
                            )}

                        </div>
                    )}

                </section>

            </main>

        </div>
    )
}

export default RecruiterKnowledge