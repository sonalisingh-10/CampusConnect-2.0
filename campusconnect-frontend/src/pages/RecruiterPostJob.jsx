import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './RecruiterPostJob.css'

function RecruiterPostJob() {
    const navigate = useNavigate()

    const [form, setForm] = useState({
        title: '',
        jobType: 'JOB',
        description: '',
        requiredSkills: '',
        educationRequirement: '',
        experienceRequirement: '',
        location: '',
        salary: '',
    })

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const handleChange = (e) => {
        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

        if (!form.title.trim()) {
            setError('Job title is required.')
            return
        }

        if (!form.description.trim()) {
            setError('Job description is required.')
            return
        }

        if (!form.requiredSkills.trim()) {
            setError('Required skills are required.')
            return
        }

        if (!form.educationRequirement.trim()) {
            setError('Education requirement is required.')
            return
        }

        try {
            setLoading(true)

            await api.post('/api/jobs', {
                title: form.title.trim(),
                jobType: form.jobType,
                description: form.description.trim(),
                requiredSkills: form.requiredSkills.trim(),
                educationRequirement:
                    form.educationRequirement.trim(),
                experienceRequirement:
                    form.experienceRequirement.trim(),
                location: form.location.trim(),
                salary: form.salary.trim(),
            })

            setSuccess(
                'Job posting created successfully.'
            )

            setForm({
                title: '',
                jobType: 'JOB',
                description: '',
                requiredSkills: '',
                educationRequirement: '',
                experienceRequirement: '',
                location: '',
                salary: '',
            })

            setTimeout(() => {
                navigate('/recruiter/jobs')
            }, 1000)

        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Failed to create job posting.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="recruiter-post-page">

            <header className="recruiter-post-navbar">

                <div
                    className="recruiter-post-brand"
                    onClick={() =>
                        navigate('/recruiter/dashboard')
                    }
                >
                    <div className="recruiter-post-brand-icon">
                        CC
                    </div>

                    <div>
                        <h2>CampusConnect</h2>
                        <span>Recruiter Portal</span>
                    </div>
                </div>

                <button
                    className="back-dashboard-btn"
                    onClick={() =>
                        navigate('/recruiter/dashboard')
                    }
                >
                    ← Dashboard
                </button>

            </header>

            <main className="recruiter-post-main">

                <div className="recruiter-post-heading">

                    <p>JOB MANAGEMENT</p>

                    <h1>
                        Create Job / Internship
                    </h1>

                    <span>
            Publish an opportunity for students on
            CampusConnect.
          </span>

                </div>

                <div className="recruiter-post-card">

                    {error && (
                        <div className="post-error">
                            ⚠️ {error}
                        </div>
                    )}

                    {success && (
                        <div className="post-success">
                            ✅ {success}
                        </div>
                    )}

                    <form
                        className="recruiter-post-form"
                        onSubmit={handleSubmit}
                    >

                        {/* TITLE */}

                        <div className="post-form-group full">
                            <label>
                                Job / Internship Title
                            </label>

                            <input
                                type="text"
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="e.g. Java Developer Intern"
                            />
                        </div>

                        {/* TYPE */}

                        <div className="post-form-group">
                            <label>
                                Opportunity Type
                            </label>

                            <select
                                name="jobType"
                                value={form.jobType}
                                onChange={handleChange}
                            >
                                <option value="JOB">
                                    Full-Time Job
                                </option>

                                <option value="INTERNSHIP">
                                    Internship
                                </option>
                            </select>
                        </div>

                        {/* LOCATION */}

                        <div className="post-form-group">
                            <label>
                                Location
                            </label>

                            <input
                                type="text"
                                name="location"
                                value={form.location}
                                onChange={handleChange}
                                placeholder="e.g. Kolkata / Remote"
                            />
                        </div>

                        {/* EDUCATION */}

                        <div className="post-form-group">
                            <label>
                                Education Requirement
                            </label>

                            <input
                                type="text"
                                name="educationRequirement"
                                value={form.educationRequirement}
                                onChange={handleChange}
                                placeholder="e.g. B.Tech / BCA / MCA"
                            />
                        </div>

                        {/* EXPERIENCE */}

                        <div className="post-form-group">
                            <label>
                                Experience Requirement
                            </label>

                            <input
                                type="text"
                                name="experienceRequirement"
                                value={form.experienceRequirement}
                                onChange={handleChange}
                                placeholder="e.g. Fresher / 1-2 years"
                            />
                        </div>

                        {/* SALARY */}

                        <div className="post-form-group">
                            <label>
                                Salary / Stipend
                            </label>

                            <input
                                type="text"
                                name="salary"
                                value={form.salary}
                                onChange={handleChange}
                                placeholder="e.g. ₹25,000/month"
                            />
                        </div>

                        {/* SKILLS */}

                        <div className="post-form-group full">
                            <label>
                                Required Skills
                            </label>

                            <input
                                type="text"
                                name="requiredSkills"
                                value={form.requiredSkills}
                                onChange={handleChange}
                                placeholder="e.g. Java, SQL, Spring Boot, REST API"
                            />

                            <small>
                                Separate multiple skills using commas.
                            </small>
                        </div>

                        {/* DESCRIPTION */}

                        <div className="post-form-group full">
                            <label>
                                Job Description
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe the role, responsibilities and expectations..."
                                rows="7"
                            />
                        </div>

                        {/* BUTTONS */}

                        <div className="post-form-actions">

                            <button
                                type="button"
                                className="cancel-post-btn"
                                onClick={() =>
                                    navigate('/recruiter/dashboard')
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="publish-job-btn"
                                disabled={loading}
                            >
                                {loading
                                    ? 'Publishing...'
                                    : 'Publish Opportunity'}
                            </button>

                        </div>

                    </form>

                </div>

            </main>

        </div>
    )
}

export default RecruiterPostJob