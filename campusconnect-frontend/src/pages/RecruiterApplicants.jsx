import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../services/api'
import './RecruiterApplicants.css'

function RecruiterApplicants() {
    const navigate = useNavigate()
    const location = useLocation()

    const queryParams = new URLSearchParams(location.search)
    const selectedJobId = queryParams.get('jobId')

    const [applications, setApplications] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [updatingId, setUpdatingId] = useState(null)

    const [statusFilter, setStatusFilter] = useState('ALL')
    const [search, setSearch] = useState('')

    useEffect(() => {
        loadApplications()
    }, [])

    const loadApplications = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get(
                '/api/job-applications'
            )

            const data = Array.isArray(response.data)
                ? response.data
                : response.data?.content ||
                response.data?.applications ||
                []

            setApplications(data)

        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                'Unable to load applications.'
            )
        } finally {
            setLoading(false)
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

    const normalizeStatus = (value) => {
        const status = String(
            value || 'APPLIED'
        ).toUpperCase()

        return status
    }

    const filteredApplications = useMemo(() => {
        return applications.filter((application) => {

            const applicationJobId =
                getValue(
                    application,
                    ['jobId', 'job?.id'],
                    ''
                )

            const studentName =
                getValue(
                    application,
                    [
                        'studentName',
                        'candidateName',
                        'student?.name',
                        'name',
                    ],
                    ''
                )

            const studentEmail =
                getValue(
                    application,
                    [
                        'studentEmail',
                        'candidateEmail',
                        'student?.email',
                        'email',
                    ],
                    ''
                )

            const jobTitle =
                getValue(
                    application,
                    [
                        'jobTitle',
                        'title',
                        'job?.title',
                        'job?.jobTitle',
                    ],
                    ''
                )

            const currentStatus =
                normalizeStatus(
                    getValue(
                        application,
                        ['status', 'applicationStatus'],
                        'APPLIED'
                    )
                )

            const searchText =
                `${studentName} ${studentEmail} ${jobTitle}`
                    .toLowerCase()

            const matchesSearch =
                searchText.includes(
                    search.toLowerCase().trim()
                )

            const matchesStatus =
                statusFilter === 'ALL' ||
                currentStatus === statusFilter

            const matchesJob =
                !selectedJobId ||
                String(applicationJobId) ===
                String(selectedJobId)

            return (
                matchesSearch &&
                matchesStatus &&
                matchesJob
            )
        })
    }, [
        applications,
        search,
        statusFilter,
        selectedJobId,
    ])

    const updateStatus = async (
        applicationId,
        status
    ) => {
        try {
            setUpdatingId(applicationId)

            await api.put(
                `/api/job-applications/${applicationId}/status`,
                null,
                {
                    params: {
                        status,
                    },
                }
            )

            setApplications((prev) =>
                prev.map((application) => {

                    const id = getValue(
                        application,
                        ['id', 'applicationId'],
                        ''
                    )

                    if (
                        String(id) ===
                        String(applicationId)
                    ) {
                        return {
                            ...application,
                            status,
                            applicationStatus: status,
                        }
                    }

                    return application
                })
            )

        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                `Unable to update status to ${status}.`
            )
        } finally {
            setUpdatingId(null)
        }
    }

    const formatStatus = (status) => {
        switch (normalizeStatus(status)) {
            case 'SHORTLISTED':
                return 'Shortlisted'

            case 'SELECTED':
                return 'Selected'

            case 'REJECTED':
                return 'Rejected'

            case 'APPLIED':
                return 'Applied'

            default:
                return String(status || 'Applied')
        }
    }

    const getStatusClass = (status) => {
        switch (normalizeStatus(status)) {
            case 'SHORTLISTED':
                return 'shortlisted'

            case 'SELECTED':
                return 'selected'

            case 'REJECTED':
                return 'rejected'

            default:
                return 'applied'
        }
    }

    const formatDate = (application) => {
        const date = getValue(
            application,
            [
                'appliedAt',
                'createdAt',
                'applicationDate',
                'appliedDate',
            ],
            ''
        )

        if (!date) {
            return ''
        }

        try {
            return new Date(date).toLocaleDateString(
                'en-IN',
                {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                }
            )
        } catch {
            return ''
        }
    }

    return (
        <div className="recruiter-applicants-page">

            {/* NAVBAR */}
            <header className="recruiter-applicants-navbar">

                <div
                    className="recruiter-applicants-brand"
                    onClick={() =>
                        navigate('/recruiter/dashboard')
                    }
                >
                    <div className="recruiter-applicants-brand-icon">
                        CC
                    </div>

                    <div>
                        <h2>CampusConnect</h2>
                        <span>Recruiter Portal</span>
                    </div>
                </div>

                <div className="applicants-nav-actions">

                    <button
                        onClick={() =>
                            navigate('/recruiter/jobs')
                        }
                        className="applicants-back-btn"
                    >
                        ← Manage Jobs
                    </button>

                    <button
                        onClick={() =>
                            navigate('/recruiter/dashboard')
                        }
                        className="applicants-dashboard-btn"
                    >
                        Dashboard
                    </button>

                </div>

            </header>

            {/* MAIN */}
            <main className="recruiter-applicants-main">

                <div className="applicants-heading">

                    <div>
                        <p>RECRUITMENT MANAGEMENT</p>

                        <h1>
                            Applicants
                        </h1>

                        <span>
              Review student applications and manage
              recruitment status.
            </span>
                    </div>

                    <div className="applicants-count-card">

                        <strong>
                            {filteredApplications.length}
                        </strong>

                        <span>
              Applications
            </span>

                    </div>

                </div>

                {/* FILTERS */}
                <div className="applicants-filter-bar">

                    <div className="applicants-search">

                        <span>⌕</span>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search candidate or job..."
                        />

                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(e.target.value)
                        }
                    >
                        <option value="ALL">
                            All Status
                        </option>

                        <option value="APPLIED">
                            Applied
                        </option>

                        <option value="SHORTLISTED">
                            Shortlisted
                        </option>

                        <option value="SELECTED">
                            Selected
                        </option>

                        <option value="REJECTED">
                            Rejected
                        </option>
                    </select>

                </div>

                {selectedJobId && (
                    <div className="job-filter-note">
                        Showing applicants for selected job
                        <button
                            onClick={() =>
                                navigate('/recruiter/applicants')
                            }
                        >
                            Show All
                        </button>
                    </div>
                )}

                {/* ERROR */}
                {error && (
                    <div className="applicants-error">
                        ⚠️ {error}
                    </div>
                )}

                {/* LOADING */}
                {loading && (
                    <div className="applicants-empty">

                        <div className="applicants-loader"></div>

                        <p>
                            Loading applications...
                        </p>

                    </div>
                )}

                {/* EMPTY */}
                {!loading &&
                    !error &&
                    filteredApplications.length === 0 && (

                        <div className="applicants-empty">

                            <div className="empty-applicants-icon">
                                👥
                            </div>

                            <h3>
                                No applicants found
                            </h3>

                            <p>
                                There are no applications matching
                                the selected filters.
                            </p>

                        </div>
                    )}

                {/* APPLICATIONS */}
                {!loading &&
                    filteredApplications.length > 0 && (

                        <div className="applicants-list">

                            {filteredApplications.map(
                                (application, index) => {

                                    const id = getValue(
                                        application,
                                        ['id', 'applicationId'],
                                        index
                                    )

                                    const studentName = getValue(
                                        application,
                                        [
                                            'studentName',
                                            'candidateName',
                                            'student?.name',
                                            'name',
                                        ],
                                        'Student'
                                    )

                                    const studentEmail = getValue(
                                        application,
                                        [
                                            'studentEmail',
                                            'candidateEmail',
                                            'student?.email',
                                            'email',
                                        ],
                                        ''
                                    )

                                    const studentPhone = getValue(
                                        application,
                                        [
                                            'studentPhone',
                                            'candidatePhone',
                                            'phone',
                                            'student?.phone',
                                        ],
                                        ''
                                    )

                                    const jobTitle = getValue(
                                        application,
                                        [
                                            'jobTitle',
                                            'title',
                                            'job?.title',
                                            'job?.jobTitle',
                                        ],
                                        'Job Opportunity'
                                    )

                                    const branch = getValue(
                                        application,
                                        [
                                            'department',
                                            'branch',
                                            'studentDepartment',
                                        ],
                                        ''
                                    )

                                    const education = getValue(
                                        application,
                                        [
                                            'education',
                                            'qualification',
                                            'studentEducation',
                                        ],
                                        ''
                                    )

                                    const skills = getValue(
                                        application,
                                        [
                                            'skills',
                                            'studentSkills',
                                        ],
                                        ''
                                    )

                                    const currentStatus =
                                        normalizeStatus(
                                            getValue(
                                                application,
                                                [
                                                    'status',
                                                    'applicationStatus',
                                                ],
                                                'APPLIED'
                                            )
                                        )

                                    return (
                                        <article
                                            className="applicant-card"
                                            key={id}
                                        >

                                            {/* TOP */}
                                            <div className="applicant-top">

                                                <div className="candidate-info">

                                                    <div className="candidate-avatar">
                                                        {String(studentName)
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>

                                                        <h2>
                                                            {studentName}
                                                        </h2>

                                                        <p>
                                                            {studentEmail ||
                                                                'Email not available'}
                                                        </p>

                                                    </div>

                                                </div>

                                                <span
                                                    className={`application-status ${getStatusClass(
                                                        currentStatus
                                                    )}`}
                                                >
                          {formatStatus(
                              currentStatus
                          )}
                        </span>

                                            </div>

                                            {/* JOB */}
                                            <div className="applied-job-row">

                        <span>
                          Applied for
                        </span>

                                                <strong>
                                                    {jobTitle}
                                                </strong>

                                            </div>

                                            {/* DETAILS */}
                                            <div className="candidate-details">

                                                {studentPhone && (
                                                    <div>
                                                        <span>Phone</span>
                                                        <strong>
                                                            {studentPhone}
                                                        </strong>
                                                    </div>
                                                )}

                                                {branch && (
                                                    <div>
                                                        <span>Department</span>
                                                        <strong>
                                                            {branch}
                                                        </strong>
                                                    </div>
                                                )}

                                                {education && (
                                                    <div>
                                                        <span>Education</span>
                                                        <strong>
                                                            {education}
                                                        </strong>
                                                    </div>
                                                )}

                                                {formatDate(application) && (
                                                    <div>
                                                        <span>Applied On</span>
                                                        <strong>
                                                            {formatDate(
                                                                application
                                                            )}
                                                        </strong>
                                                    </div>
                                                )}

                                            </div>

                                            {/* SKILLS */}
                                            {skills && (
                                                <div className="candidate-skills">

                          <span>
                            Skills
                          </span>

                                                    <div>
                                                        {String(skills)
                                                            .split(',')
                                                            .map(
                                                                (
                                                                    skill,
                                                                    skillIndex
                                                                ) => (
                                                                    <span
                                                                        key={
                                                                            skillIndex
                                                                        }
                                                                    >
                                    {skill.trim()}
                                  </span>
                                                                )
                                                            )}
                                                    </div>

                                                </div>
                                            )}

                                            {/* ACTIONS */}
                                            <div className="applicant-actions">

                                                {currentStatus !==
                                                    'SHORTLISTED' &&
                                                    currentStatus !==
                                                    'SELECTED' && (
                                                        <button
                                                            className="shortlist-btn"
                                                            disabled={
                                                                updatingId === id
                                                            }
                                                            onClick={() =>
                                                                updateStatus(
                                                                    id,
                                                                    'SHORTLISTED'
                                                                )
                                                            }
                                                        >
                                                            {updatingId === id
                                                                ? 'Updating...'
                                                                : '✓ Shortlist'}
                                                        </button>
                                                    )}

                                                {currentStatus !==
                                                    'SELECTED' && (
                                                        <button
                                                            className="select-btn"
                                                            disabled={
                                                                updatingId === id
                                                            }
                                                            onClick={() =>
                                                                updateStatus(
                                                                    id,
                                                                    'SELECTED'
                                                                )
                                                            }
                                                        >
                                                            ✓ Select
                                                        </button>
                                                    )}

                                                {currentStatus !==
                                                    'REJECTED' && (
                                                        <button
                                                            className="reject-btn"
                                                            disabled={
                                                                updatingId === id
                                                            }
                                                            onClick={() =>
                                                                updateStatus(
                                                                    id,
                                                                    'REJECTED'
                                                                )
                                                            }
                                                        >
                                                            Reject
                                                        </button>
                                                    )}

                                            </div>

                                        </article>
                                    )
                                }
                            )}

                        </div>
                    )}

            </main>

        </div>
    )
}

export default RecruiterApplicants