import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './RecruiterJobs.css'

function RecruiterJobs() {
    const navigate = useNavigate()

    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [search, setSearch] = useState('')
    const [typeFilter, setTypeFilter] = useState('ALL')

    useEffect(() => {
        loadJobs()
    }, [])

    const loadJobs = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get('/api/jobs')

            const data = Array.isArray(response.data)
                ? response.data
                : response.data?.content ||
                response.data?.jobs ||
                []

            setJobs(data)

        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                'Unable to load jobs.'
            )
        } finally {
            setLoading(false)
        }
    }

    const getValue = (job, fields, fallback = '') => {
        for (const field of fields) {
            if (
                job?.[field] !== undefined &&
                job?.[field] !== null &&
                String(job[field]).trim() !== ''
            ) {
                return job[field]
            }
        }

        return fallback
    }

    const filteredJobs = useMemo(() => {
        return jobs.filter((job) => {

            const title = getValue(
                job,
                ['title', 'jobTitle', 'name'],
                ''
            )

            const company = getValue(
                job,
                ['companyName', 'company', 'recruiterName'],
                ''
            )

            const description = getValue(
                job,
                ['description', 'jobDescription'],
                ''
            )

            const type = String(
                getValue(
                    job,
                    ['jobType', 'type', 'employmentType'],
                    ''
                )
            ).toUpperCase()

            const searchText = (
                `${title} ${company} ${description}`
            ).toLowerCase()

            const matchesSearch =
                searchText.includes(
                    search.toLowerCase().trim()
                )

            const matchesType =
                typeFilter === 'ALL' ||
                type === typeFilter

            return matchesSearch && matchesType
        })
    }, [jobs, search, typeFilter])

    const formatType = (job) => {
        const type = String(
            getValue(
                job,
                ['jobType', 'type', 'employmentType'],
                'JOB'
            )
        ).toUpperCase()

        if (type === 'INTERNSHIP') {
            return 'Internship'
        }

        return 'Job'
    }

    const formatDate = (job) => {
        const date = getValue(
            job,
            ['createdAt', 'postedAt', 'datePosted'],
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
        <div className="recruiter-jobs-page">

            {/* NAVBAR */}
            <header className="recruiter-jobs-navbar">

                <div
                    className="recruiter-jobs-brand"
                    onClick={() =>
                        navigate('/recruiter/dashboard')
                    }
                >
                    <div className="recruiter-jobs-brand-icon">
                        CC
                    </div>

                    <div>
                        <h2>CampusConnect</h2>
                        <span>Recruiter Portal</span>
                    </div>
                </div>

                <div className="recruiter-jobs-nav-actions">

                    <button
                        className="jobs-dashboard-btn"
                        onClick={() =>
                            navigate('/recruiter/dashboard')
                        }
                    >
                        ← Dashboard
                    </button>

                    <button
                        className="jobs-new-btn"
                        onClick={() =>
                            navigate('/recruiter/jobs/new')
                        }
                    >
                        + Post Job
                    </button>

                </div>

            </header>

            {/* MAIN */}
            <main className="recruiter-jobs-main">

                <div className="recruiter-jobs-heading">

                    <div>
                        <p>JOB MANAGEMENT</p>

                        <h1>
                            Job & Internship Postings
                        </h1>

                        <span>
              View available recruitment opportunities
              and manage applicant access.
            </span>
                    </div>

                    <div className="jobs-count-box">
                        <strong>{jobs.length}</strong>
                        <span>Total Postings</span>
                    </div>

                </div>

                {/* FILTERS */}
                <div className="jobs-filter-bar">

                    <div className="jobs-search-wrapper">

                        <span>⌕</span>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search jobs, companies..."
                        />

                    </div>

                    <select
                        value={typeFilter}
                        onChange={(e) =>
                            setTypeFilter(e.target.value)
                        }
                    >
                        <option value="ALL">
                            All Opportunities
                        </option>

                        <option value="JOB">
                            Jobs
                        </option>

                        <option value="INTERNSHIP">
                            Internships
                        </option>
                    </select>

                </div>

                {/* ERROR */}
                {error && (
                    <div className="jobs-error">
                        ⚠️ {error}
                    </div>
                )}

                {/* LOADING */}
                {loading && (
                    <div className="jobs-empty-state">
                        <div className="jobs-loader"></div>

                        <p>
                            Loading job postings...
                        </p>
                    </div>
                )}

                {/* EMPTY */}
                {!loading && !error && filteredJobs.length === 0 && (
                    <div className="jobs-empty-state">

                        <div className="empty-job-icon">
                            💼
                        </div>

                        <h3>
                            No job postings found
                        </h3>

                        <p>
                            Create your first job or internship
                            opportunity for students.
                        </p>

                        <button
                            onClick={() =>
                                navigate('/recruiter/jobs/new')
                            }
                        >
                            + Post New Opportunity
                        </button>

                    </div>
                )}

                {/* JOBS */}
                {!loading && filteredJobs.length > 0 && (
                    <div className="recruiter-jobs-list">

                        {filteredJobs.map((job, index) => {

                            const id = getValue(
                                job,
                                ['id', 'jobId'],
                                index
                            )

                            const title = getValue(
                                job,
                                ['title', 'jobTitle', 'name'],
                                'Untitled Position'
                            )

                            const company = getValue(
                                job,
                                [
                                    'companyName',
                                    'company',
                                    'recruiterName',
                                ],
                                'Company'
                            )

                            const location = getValue(
                                job,
                                ['location', 'jobLocation'],
                                'Location not specified'
                            )

                            const salary = getValue(
                                job,
                                ['salary', 'package', 'stipend'],
                                ''
                            )

                            const education = getValue(
                                job,
                                [
                                    'educationRequirement',
                                    'education',
                                    'eligibility',
                                ],
                                ''
                            )

                            const experience = getValue(
                                job,
                                [
                                    'experienceRequirement',
                                    'experience',
                                    'requiredExperience',
                                ],
                                ''
                            )

                            const skills = getValue(
                                job,
                                [
                                    'requiredSkills',
                                    'skills',
                                    'skillsRequired',
                                ],
                                ''
                            )

                            const description = getValue(
                                job,
                                ['description', 'jobDescription'],
                                'No description available.'
                            )

                            return (
                                <article
                                    className="recruiter-job-card"
                                    key={id}
                                >

                                    <div className="job-card-top">

                                        <div className="job-title-section">

                                            <div className="job-company-icon">
                                                {String(company)
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>

                                            <div>

                                                <h2>
                                                    {title}
                                                </h2>

                                                <p>
                                                    {company}
                                                </p>

                                            </div>

                                        </div>

                                        <span
                                            className={`job-type-badge ${
                                                formatType(job) === 'Internship'
                                                    ? 'internship'
                                                    : 'job'
                                            }`}
                                        >
                      {formatType(job)}
                    </span>

                                    </div>

                                    <div className="job-meta-row">

                    <span>
                      📍 {location}
                    </span>

                                        {salary && (
                                            <span>
                        💰 {salary}
                      </span>
                                        )}

                                        {formatDate(job) && (
                                            <span>
                        📅 {formatDate(job)}
                      </span>
                                        )}

                                    </div>

                                    <div className="job-description">

                                        <h4>
                                            Description
                                        </h4>

                                        <p>
                                            {description.length > 240
                                                ? `${description.substring(
                                                    0,
                                                    240
                                                )}...`
                                                : description}
                                        </p>

                                    </div>

                                    {(education ||
                                        experience ||
                                        skills) && (

                                        <div className="job-requirements">

                                            {education && (
                                                <div className="requirement-item">

                          <span>
                            Education
                          </span>

                                                    <strong>
                                                        {education}
                                                    </strong>

                                                </div>
                                            )}

                                            {experience && (
                                                <div className="requirement-item">

                          <span>
                            Experience
                          </span>

                                                    <strong>
                                                        {experience}
                                                    </strong>

                                                </div>
                                            )}

                                        </div>
                                    )}

                                    {skills && (
                                        <div className="skills-section">

                      <span>
                        Required Skills
                      </span>

                                            <div className="skill-list">

                                                {String(skills)
                                                    .split(',')
                                                    .map((skill, skillIndex) => (
                                                        <span
                                                            key={skillIndex}
                                                        >
                              {skill.trim()}
                            </span>
                                                    ))}

                                            </div>

                                        </div>
                                    )}

                                    <div className="job-card-actions">

                                        <button
                                            className="applicants-btn"
                                            onClick={() =>
                                                navigate(
                                                    `/recruiter/applicants?jobId=${id}`
                                                )
                                            }
                                        >
                                            👥 View Applicants
                                        </button>

                                    </div>

                                </article>
                            )
                        })}

                    </div>
                )}

            </main>

        </div>
    )
}

export default RecruiterJobs