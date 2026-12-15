import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api'
import './DetailsPages.css'

function JobDetails() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [job, setJob] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchJob = async () => {
            try {
                setLoading(true)
                setError('')

                const response = await api.get('/api/jobs')

                const jobs = Array.isArray(response.data)
                    ? response.data
                    : response.data?.content || []

                const foundJob = jobs.find(
                    (item) =>
                        String(item.id ?? item.jobId) === String(id)
                )

                if (!foundJob) {
                    setError('Job / internship not found.')
                    return
                }

                setJob(foundJob)
            } catch (err) {
                console.error(err)

                setError(
                    err.response?.data?.message ||
                    'Unable to load job details.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchJob()
    }, [id])

    const handleApply = () => {
        const token = localStorage.getItem('token')
        const role = localStorage.getItem('role')

        const jobId = job?.id ?? job?.jobId

        if (!jobId) {
            alert('Job ID is unavailable.')
            return
        }

        /*
          StudentJobs page supports:
          /student/jobs?apply=JOB_ID

          After login/register we directly navigate there.
          StudentJobs automatically submits the application.
        */
        const target = `/student/jobs?apply=${jobId}`

        // Guest user
        if (!token) {
            const encodedTarget = encodeURIComponent(target)

            const shouldRegister = window.confirm(
                'You need a CampusConnect Student account to apply.\n\n' +
                'Click OK to create a new account.\n' +
                'Click Cancel to login.'
            )

            if (shouldRegister) {
                navigate(`/register/student?redirect=${encodedTarget}`)
            } else {
                navigate(`/login?redirect=${encodedTarget}`)
            }

            return
        }

        // Logged-in but not student
        if (role !== 'STUDENT') {
            alert(
                'Only a Student account can apply for jobs or internships.'
            )
            return
        }

        // Logged-in student
        navigate(target)
    }

    if (loading) {
        return (
            <div className="details-page">
                <div className="details-loading">
                    Loading job details...
                </div>
            </div>
        )
    }

    if (error || !job) {
        return (
            <div className="details-page">
                <div className="details-error">
                    {error || 'Job / internship not found.'}
                </div>

                <button
                    className="details-back-btn"
                    onClick={() => navigate('/explore')}
                >
                    Back to Explore
                </button>
            </div>
        )
    }

    const jobId = job.id ?? job.jobId

    const jobTitle =
        job.title ||
        job.jobTitle ||
        job.name ||
        'Job / Internship'

    const jobType =
        String(
            job.jobType ||
            job.type ||
            job.positionType ||
            'JOB'
        ).toUpperCase()

    const isInternship = jobType === 'INTERNSHIP'

    const description =
        job.description ||
        'No description available.'

    const requiredSkills =
        job.requiredSkills ||
        job.skills ||
        'Not specified'

    const educationRequirement =
        job.educationRequirement ||
        job.education ||
        'Not specified'

    const experienceRequirement =
        job.experienceRequirement ||
        job.experience ||
        'Not specified'

    const location =
        job.location ||
        'Not specified'

    const salary =
        job.salary ||
        job.package ||
        job.stipend ||
        'Not specified'

    const companyName =
        job.companyName ||
        job.company?.companyName ||
        job.company?.name ||
        job.recruiter?.companyName ||
        'Company information unavailable'

    return (
        <div className="details-page">

            {/* NAVBAR */}
            <nav className="details-navbar">

                <div
                    className="details-logo"
                    onClick={() => navigate('/')}
                >
                    CampusConnect
                </div>

                <div className="details-nav-links">

                    <button onClick={() => navigate('/explore')}>
                        Explore
                    </button>

                    <button onClick={() => navigate('/colleges')}>
                        Colleges
                    </button>

                    <button onClick={() => navigate('/courses')}>
                        Courses
                    </button>

                    <button onClick={() => navigate('/jobs')}>
                        Jobs
                    </button>

                    <button onClick={() => navigate('/internships')}>
                        Internships
                    </button>

                </div>

                <div className="details-nav-actions">

                    <button onClick={() => navigate('/login')}>
                        Login
                    </button>

                    <button
                        className="details-register-btn"
                        onClick={() => navigate('/register')}
                    >
                        Register
                    </button>

                </div>

            </nav>

            {/* CONTENT */}
            <main className="details-container">

                <button
                    className="details-back-link"
                    onClick={() => navigate('/explore')}
                >
                    ← Back to Explore
                </button>

                <section className="details-card">

                    <div className="details-header">

                        <div>

              <span className="details-badge">
                {isInternship ? 'INTERNSHIP' : 'JOB'}
              </span>

                            <h1>{jobTitle}</h1>

                            <p className="details-subtitle">
                                {companyName}
                            </p>

                        </div>

                        <button
                            className="details-apply-btn"
                            onClick={handleApply}
                        >
                            Apply Now
                        </button>

                    </div>

                    <div className="details-section">

                        <h2>About the Position</h2>

                        <p>{description}</p>

                    </div>

                    <div className="details-info-grid">

                        <div className="details-info-box">
                            <span>Company</span>
                            <strong>{companyName}</strong>
                        </div>

                        <div className="details-info-box">
                            <span>Type</span>
                            <strong>
                                {isInternship ? 'Internship' : 'Job'}
                            </strong>
                        </div>

                        <div className="details-info-box">
                            <span>Location</span>
                            <strong>{location}</strong>
                        </div>

                        <div className="details-info-box">
                            <span>Salary / Package</span>
                            <strong>{salary}</strong>
                        </div>

                    </div>

                    <div className="details-section">

                        <h2>Requirements</h2>

                        <div className="details-requirements">

                            <div>
                                <strong>Required Skills</strong>
                                <p>{requiredSkills}</p>
                            </div>

                            <div>
                                <strong>Education</strong>
                                <p>{educationRequirement}</p>
                            </div>

                            <div>
                                <strong>Experience</strong>
                                <p>{experienceRequirement}</p>
                            </div>

                        </div>

                    </div>

                    <div className="details-section">

                        <h2>How to Apply</h2>

                        <p>
                            You can explore this opportunity without
                            creating an account. To submit an application,
                            you need a CampusConnect Student account.
                        </p>

                        <button
                            className="details-apply-btn secondary"
                            onClick={handleApply}
                        >
                            Apply for this {isInternship ? 'Internship' : 'Job'}
                        </button>

                    </div>

                </section>

            </main>

            {/* FOOTER */}
            <footer className="details-footer">

                <p>
                    © {new Date().getFullYear()} CampusConnect
                </p>

            </footer>

        </div>
    )
}

export default JobDetails