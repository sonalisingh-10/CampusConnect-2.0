import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './CollegeApplications.css'

function CollegeApplications() {
    const navigate = useNavigate()

    const [applications, setApplications] = useState([])
    const [loading, setLoading] = useState(true)
    const [updatingId, setUpdatingId] = useState(null)

    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        fetchApplications()
    }, [])

    const fetchApplications = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get('/api/admission-applications')

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.content || []

            setApplications(data)
        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                'Unable to load admission applications.'
            )
        } finally {
            setLoading(false)
        }
    }

    const updateStatus = async (id, status) => {
        try {
            setUpdatingId(id)
            setSuccess('')
            setError('')

            await api.put(
                `/api/admission-applications/${id}/status`,
                null,
                {
                    params: {
                        status: status,
                    },
                }
            )

            setSuccess(
                `Application ${status.toLowerCase()} successfully.`
            )

            await fetchApplications()
        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Unable to update application status.'
            )
        } finally {
            setUpdatingId(null)
        }
    }

    const formatDate = (date) => {
        if (!date) return 'Not available'

        return new Date(date).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    const getStatusClass = (status) => {
        const value = String(status || '').toUpperCase()

        if (value === 'ACCEPTED') return 'status-accepted'
        if (value === 'REJECTED') return 'status-rejected'

        return 'status-applied'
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
        <div className="college-applications-page">

            <nav className="college-applications-navbar">

                <div>
                    <h2>CampusConnect</h2>
                    <span>College Portal</span>
                </div>

                <div className="college-applications-nav-actions">

                    <button
                        className="applications-dashboard-btn"
                        onClick={() => navigate('/college/dashboard')}
                    >
                        ← Dashboard
                    </button>

                    <button
                        className="applications-refresh-btn"
                        onClick={fetchApplications}
                    >
                        ↻ Refresh
                    </button>

                    <button
                        className="applications-logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </div>

            </nav>

            <main className="college-applications-content">

                <div className="college-applications-header">

                    <div>
                        <p>ADMISSION MANAGEMENT</p>

                        <h1>Admission Applications</h1>

                        <span>
              Review student applications and update their admission status.
            </span>
                    </div>

                    <div className="application-count">
                        <strong>{applications.length}</strong>
                        <span>Applications</span>
                    </div>

                </div>

                {success && (
                    <div className="applications-success">
                        ✅ {success}
                    </div>
                )}

                {error && (
                    <div className="applications-error">
                        ⚠️ {error}
                    </div>
                )}

                {loading ? (

                    <div className="applications-loading">
                        <div className="loading-spinner"></div>
                        <p>Loading applications...</p>
                    </div>

                ) : applications.length === 0 ? (

                    <div className="applications-empty">

                        <div className="empty-icon">📭</div>

                        <h2>No Applications Yet</h2>

                        <p>
                            Student admission applications for your college
                            will appear here.
                        </p>

                        <button
                            onClick={() => navigate('/college/courses')}
                        >
                            Manage Courses
                        </button>

                    </div>

                ) : (

                    <div className="applications-list">

                        {applications.map((application) => {

                            const status = String(
                                application.status || 'APPLIED'
                            ).toUpperCase()

                            const isUpdating =
                                updatingId === application.id

                            return (

                                <div
                                    className="college-application-card"
                                    key={application.id}
                                >

                                    <div className="application-card-header">

                                        <div>
                      <span className="application-label">
                        APPLICATION ID
                      </span>

                                            <h3>
                                                #{application.id}
                                            </h3>
                                        </div>

                                        <span
                                            className={`application-status ${getStatusClass(status)}`}
                                        >
                      {status}
                    </span>

                                    </div>

                                    <div className="application-main-info">

                                        <div className="application-info-box">

                                            <span>👨‍🎓 Student</span>

                                            <strong>
                                                {application.studentName ||
                                                    `Student #${application.studentId}`}
                                            </strong>

                                        </div>

                                        <div className="application-info-box">

                                            <span>📚 Course</span>

                                            <strong>
                                                {application.courseName ||
                                                    `Course #${application.courseId}`}
                                            </strong>

                                        </div>

                                        <div className="application-info-box">

                                            <span>🆔 Student ID</span>

                                            <strong>
                                                {application.studentId}
                                            </strong>

                                        </div>

                                        <div className="application-info-box">

                                            <span>📅 Applied On</span>

                                            <strong>
                                                {formatDate(application.appliedAt)}
                                            </strong>

                                        </div>

                                    </div>

                                    {application.acceptedAt && (
                                        <div className="accepted-date">
                                            ✅ Accepted on {formatDate(application.acceptedAt)}
                                        </div>
                                    )}

                                    <div className="application-actions">

                                        {status === 'APPLIED' ? (
                                            <>
                                                <button
                                                    className="accept-application-btn"
                                                    disabled={isUpdating}
                                                    onClick={() =>
                                                        updateStatus(
                                                            application.id,
                                                            'ACCEPTED'
                                                        )
                                                    }
                                                >
                                                    {isUpdating
                                                        ? 'Updating...'
                                                        : '✓ Accept'}
                                                </button>

                                                <button
                                                    className="reject-application-btn"
                                                    disabled={isUpdating}
                                                    onClick={() =>
                                                        updateStatus(
                                                            application.id,
                                                            'REJECTED'
                                                        )
                                                    }
                                                >
                                                    {isUpdating
                                                        ? 'Updating...'
                                                        : '✕ Reject'}
                                                </button>
                                            </>
                                        ) : (
                                            <span className="application-completed-text">
                        Application status has been updated.
                      </span>
                                        )}

                                    </div>

                                </div>

                            )
                        })}

                    </div>

                )}

            </main>

        </div>
    )
}

export default CollegeApplications