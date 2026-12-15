import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import './StudentJobs.css'

function StudentJobs() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const [jobs, setJobs] = useState([])
    const [profile, setProfile] = useState(null)

    const [search, setSearch] = useState('')
    const [typeFilter, setTypeFilter] = useState('ALL')

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [applyingJobId, setApplyingJobId] = useState(null)
    const [applicationMessage, setApplicationMessage] = useState('')

    /*
      Load jobs and student profile
    */
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true)
                setError('')

                const [jobsResponse, profileResponse] =
                    await Promise.all([
                        api.get('/api/jobs'),
                        api.get('/api/students/profile'),
                    ])

                const jobsData = Array.isArray(jobsResponse.data)
                    ? jobsResponse.data
                    : jobsResponse.data?.content || []

                setJobs(jobsData)
                setProfile(profileResponse.data)
            } catch (err) {
                console.error(err)

                setError(
                    err.response?.data?.message ||
                    err.response?.data?.error ||
                    'Unable to load jobs and internships.'
                )
            } finally {
                setLoading(false)
            }
        }

        loadData()
    }, [])

    /*
      Submit job / internship application
    */
    const submitJobApplication = async (job) => {
        const studentId =
            profile?.id ||
            profile?.studentId ||
            profile?.student?.id

        const jobId = job?.id ?? job?.jobId

        if (!studentId) {
            setApplicationMessage(
                'Student profile information is unavailable.'
            )
            return
        }

        if (!jobId) {
            setApplicationMessage(
                'Job ID is unavailable.'
            )
            return
        }

        setApplyingJobId(jobId)
        setApplicationMessage('')

        try {
            await api.post('/api/job-applications', {
                studentId,
                jobId,
            })

            setApplicationMessage(
                'Application submitted successfully.'
            )

            /*
              Give the user a moment to see the success message,
              then move to My Applications.
            */
            setTimeout(() => {
                navigate('/student/applications')
            }, 900)

        } catch (err) {
            console.error(err)

            setApplicationMessage(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Unable to submit application.'
            )
        } finally {
            setApplyingJobId(null)
        }
    }

    /*
      Automatic Apply

      Example:
      /student/jobs?apply=10

      This happens after a guest logs in/registers
      from the Job Details page.
    */
    useEffect(() => {
        const applyId = searchParams.get('apply')

        if (
            applyId &&
            jobs.length > 0 &&
            profile
        ) {
            const job = jobs.find(
                (item) =>
                    String(item.id ?? item.jobId) ===
                    String(applyId)
            )

            if (job) {
                submitJobApplication(job)
            }
        }
    }, [jobs, profile, searchParams])

    /*
      Search + type filtering
    */
    const filteredJobs = jobs.filter((job) => {
        const title =
            job.title ||
            job.jobTitle ||
            job.name ||
            ''

        const company =
            job.companyName ||
            job.company?.companyName ||
            job.company?.name ||
            ''

        const skills =
            job.requiredSkills ||
            job.skills ||
            ''

        const location =
            job.location ||
            ''

        const jobType = String(
            job.jobType ||
            job.type ||
            job.positionType ||
            'JOB'
        ).toUpperCase()

        const searchText = `
      ${title}
      ${company}
      ${skills}
      ${location}
    `.toLowerCase()

        const matchesSearch =
            searchText.includes(
                search.toLowerCase()
            )

        const matchesType =
            typeFilter === 'ALL' ||
            jobType === typeFilter

        return (
            matchesSearch &&
            matchesType
        )
    })

    if (loading) {
        return (
            <div className="student-jobs-page">

                <div className="student-jobs-loading">
                    Loading jobs and internships...
                </div>

            </div>
        )
    }

    return (
        <div className="student-jobs-page">

            {/* NAVBAR */}

            <nav className="student-jobs-navbar">

                <div
                    className="student-jobs-logo"
                    onClick={() =>
                        navigate('/student/dashboard')
                    }
                >
                    CampusConnect
                </div>

                <div className="student-jobs-nav-links">

                    <button
                        onClick={() =>
                            navigate('/student/dashboard')
                        }
                    >
                        Dashboard
                    </button>

                    <button
                        onClick={() =>
                            navigate('/student/courses')
                        }
                    >
                        Courses
                    </button>

                    <button className="active">
                        Jobs
                    </button>

                    <button
                        onClick={() =>
                            navigate('/student/applications')
                        }
                    >
                        My Applications
                    </button>

                    <button
                        onClick={() =>
                            navigate('/student/profile')
                        }
                    >
                        Profile
                    </button>

                </div>

                <button
                    className="student-jobs-explore-btn"
                    onClick={() =>
                        navigate('/explore')
                    }
                >
                    Explore Publicly
                </button>

            </nav>

            {/* MAIN */}

            <main className="student-jobs-container">

                <div className="student-jobs-heading">

                    <div>

            <span className="student-jobs-label">
              CAREER OPPORTUNITIES
            </span>

                        <h1>
                            Jobs & Internships
                        </h1>

                        <p>
                            Discover opportunities and apply
                            directly through CampusConnect.
                        </p>

                    </div>

                    <button
                        className="student-jobs-applications-btn"
                        onClick={() =>
                            navigate('/student/applications')
                        }
                    >
                        My Applications
                    </button>

                </div>

                {/* ERROR */}

                {error && (
                    <div className="student-jobs-error">
                        {error}
                    </div>
                )}

                {/* APPLICATION MESSAGE */}

                {applicationMessage && (
                    <div className="student-jobs-message">
                        {applicationMessage}
                    </div>
                )}

                {/* SEARCH + FILTER */}

                <div className="student-jobs-filters">

                    <input
                        type="text"
                        placeholder="Search jobs, companies, skills..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                    />

                    <div className="student-jobs-type-buttons">

                        <button
                            className={
                                typeFilter === 'ALL'
                                    ? 'active'
                                    : ''
                            }
                            onClick={() =>
                                setTypeFilter('ALL')
                            }
                        >
                            All
                        </button>

                        <button
                            className={
                                typeFilter === 'JOB'
                                    ? 'active'
                                    : ''
                            }
                            onClick={() =>
                                setTypeFilter('JOB')
                            }
                        >
                            Jobs
                        </button>

                        <button
                            className={
                                typeFilter === 'INTERNSHIP'
                                    ? 'active'
                                    : ''
                            }
                            onClick={() =>
                                setTypeFilter('INTERNSHIP')
                            }
                        >
                            Internships
                        </button>

                    </div>

                </div>

                {/* RESULTS COUNT */}

                <div className="student-jobs-results-count">
                    {filteredJobs.length}{' '}
                    {filteredJobs.length === 1
                        ? 'opportunity'
                        : 'opportunities'}{' '}
                    found
                </div>

                {/* EMPTY STATE */}

                {filteredJobs.length === 0 && (
                    <div className="student-jobs-empty">

                        <h2>
                            No opportunities found
                        </h2>

                        <p>
                            Try changing your search or
                            filter.
                        </p>

                    </div>
                )}

                {/* JOB CARDS */}

                <div className="student-jobs-grid">

                    {filteredJobs.map((job) => {

                        const jobId =
                            job.id ?? job.jobId

                        const title =
                            job.title ||
                            job.jobTitle ||
                            job.name ||
                            'Job Opportunity'

                        const company =
                            job.companyName ||
                            job.company?.companyName ||
                            job.company?.name ||
                            'Company'

                        const jobType = String(
                            job.jobType ||
                            job.type ||
                            job.positionType ||
                            'JOB'
                        ).toUpperCase()

                        const isInternship =
                            jobType === 'INTERNSHIP'

                        const location =
                            job.location ||
                            'Location not specified'

                        const skills =
                            job.requiredSkills ||
                            job.skills ||
                            'Not specified'

                        const education =
                            job.educationRequirement ||
                            job.education ||
                            'Not specified'

                        const salary =
                            job.salary ||
                            job.package ||
                            job.stipend ||
                            'Not specified'

                        const isApplying =
                            applyingJobId === jobId

                        return (
                            <div
                                className="student-job-card"
                                key={jobId}
                            >

                                <div className="student-job-card-top">

                  <span
                      className={
                          isInternship
                              ? 'student-job-type internship'
                              : 'student-job-type'
                      }
                  >
                    {isInternship
                        ? 'INTERNSHIP'
                        : 'JOB'}
                  </span>

                                    <span className="student-job-location">
                    📍 {location}
                  </span>

                                </div>

                                <h2>
                                    {title}
                                </h2>

                                <p className="student-job-company">
                                    {company}
                                </p>

                                <div className="student-job-details">

                                    <div>
                                        <span>Skills</span>
                                        <strong>
                                            {skills}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Education</span>
                                        <strong>
                                            {education}
                                        </strong>
                                    </div>

                                    <div>
                    <span>
                      Salary / Package
                    </span>
                                        <strong>
                                            {salary}
                                        </strong>
                                    </div>

                                </div>

                                <div className="student-job-actions">

                                    <button
                                        className="student-job-view-btn"
                                        onClick={() =>
                                            navigate(
                                                `/jobs/${jobId}`
                                            )
                                        }
                                    >
                                        View Details
                                    </button>

                                    <button
                                        className="student-job-apply-btn"
                                        onClick={() =>
                                            submitJobApplication(job)
                                        }
                                        disabled={isApplying}
                                    >
                                        {isApplying
                                            ? 'Applying...'
                                            : 'Apply Now'}
                                    </button>

                                </div>

                            </div>
                        )
                    })}

                </div>

            </main>

        </div>
    )
}

export default StudentJobs