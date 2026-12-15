import { useEffect, useState } from 'react'
import api from '../services/api'
import './StudentApplications.css'

function StudentApplications() {
    const [jobApplications, setJobApplications] = useState([])
    const [admissionApplications, setAdmissionApplications] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchApplications()
    }, [])

    const normalizeList = (data) => {
        if (Array.isArray(data)) return data
        if (Array.isArray(data?.content)) return data.content
        if (Array.isArray(data?.data)) return data.data
        return []
    }

    const fetchApplications = async () => {
        try {
            setLoading(true)
            setError('')

            const [jobResponse, admissionResponse] = await Promise.all([
                api.get('/api/job-applications'),
                api.get('/api/admission-applications'),
            ])

            setJobApplications(normalizeList(jobResponse.data))
            setAdmissionApplications(normalizeList(admissionResponse.data))
        } catch (err) {
            console.error(err)
            setError(
                err.response?.data?.message ||
                'Unable to load your applications right now.'
            )
        } finally {
            setLoading(false)
        }
    }

    const formatDate = (date) => {
        if (!date) return 'Not available'

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })
    }

    const getStatusClass = (status) => {
        const value = String(status || '').toLowerCase()

        if (
            value.includes('accept') ||
            value.includes('select') ||
            value.includes('hire')
        ) {
            return 'status-success'
        }

        if (
            value.includes('reject') ||
            value.includes('declin')
        ) {
            return 'status-danger'
        }

        return 'status-pending'
    }

    const getJobTitle = (application) =>
        application.jobTitle ||
        application.title ||
        application.position ||
        application.job?.jobTitle ||
        application.job?.title ||
        'Job / Internship'

    const getCompanyName = (application) =>
        application.companyName ||
        application.company ||
        application.recruiterName ||
        application.job?.companyName ||
        application.job?.company ||
        application.job?.recruiterName ||
        'Company'

    if (loading) {
        return (
            <div className="applications-page">
                <div className="applications-container">
                    <div className="applications-loading">
                        Loading your applications...
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="applications-page">
            <div className="applications-container">

                <div className="applications-header">
                    <div>
                        <p className="page-label">STUDENT PORTAL</p>
                        <h1>My Applications</h1>
                        <p>
                            Track your admission and job applications from one place.
                        </p>
                    </div>

                    <button
                        className="refresh-btn"
                        onClick={fetchApplications}
                    >
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="applications-error">
                        {error}
                    </div>
                )}

                {/* Admission Applications */}
                <section className="application-section">
                    <div className="section-heading">
                        <div>
                            <h2>Admission Applications</h2>
                            <p>Track the courses you have applied for.</p>
                        </div>

                        <span className="application-count">
              {admissionApplications.length}
            </span>
                    </div>

                    {admissionApplications.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">🎓</div>
                            <h3>No admission applications yet</h3>
                            <p>
                                Your course and college applications will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="applications-grid">
                            {admissionApplications.map((application) => (
                                <div
                                    className="application-card"
                                    key={`admission-${application.id}`}
                                >
                                    <div className="card-top">
                    <span className="application-type">
                      ADMISSION
                    </span>

                                        <span
                                            className={`status-badge ${getStatusClass(
                                                application.status
                                            )}`}
                                        >
                      {application.status || 'APPLIED'}
                    </span>
                                    </div>

                                    <h3>
                                        {application.courseName || 'Course Application'}
                                    </h3>

                                    <p className="institution-name">
                                        {application.collegeName || 'College'}
                                    </p>

                                    <div className="application-info">
                                        <div>
                                            <span>Applied On</span>
                                            <strong>
                                                {formatDate(application.appliedAt)}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Application ID</span>
                                            <strong>
                                                #{application.id ?? 'N/A'}
                                            </strong>
                                        </div>
                                    </div>

                                    {application.acceptedAt && (
                                        <div className="accepted-date">
                                            Accepted on {formatDate(application.acceptedAt)}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Job Applications */}
                <section className="application-section">
                    <div className="section-heading">
                        <div>
                            <h2>Job & Internship Applications</h2>
                            <p>Track the jobs and internships you have applied for.</p>
                        </div>

                        <span className="application-count">
              {jobApplications.length}
            </span>
                    </div>

                    {jobApplications.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">💼</div>
                            <h3>No job applications yet</h3>
                            <p>
                                Your job and internship applications will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="applications-grid">
                            {jobApplications.map((application) => (
                                <div
                                    className="application-card"
                                    key={`job-${application.id}`}
                                >
                                    <div className="card-top">
                    <span className="application-type">
                      JOB / INTERNSHIP
                    </span>

                                        <span
                                            className={`status-badge ${getStatusClass(
                                                application.status
                                            )}`}
                                        >
                      {application.status || 'APPLIED'}
                    </span>
                                    </div>

                                    <h3>{getJobTitle(application)}</h3>

                                    <p className="institution-name">
                                        {getCompanyName(application)}
                                    </p>

                                    {application.location ||
                                    application.job?.location ? (
                                        <p className="location-text">
                                            📍{' '}
                                            {application.location ||
                                                application.job?.location}
                                        </p>
                                    ) : null}

                                    <div className="application-info">
                                        <div>
                                            <span>Applied On</span>
                                            <strong>
                                                {formatDate(application.appliedAt)}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Application ID</span>
                                            <strong>
                                                #{application.id ?? 'N/A'}
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </div>
        </div>
    )
}

export default StudentApplications 