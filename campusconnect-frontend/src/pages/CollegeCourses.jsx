import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './CollegeCourses.css'

function CollegeCourses() {
    const navigate = useNavigate()

    const [courses, setCourses] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')

    const [form, setForm] = useState({
        courseName: '',
        description: '',
        eligibility: '',
        fees: '',
    })

    useEffect(() => {
        fetchCourses()
    }, [])

    const fetchCourses = async () => {
        try {
            setLoading(true)

            const response = await api.get('/api/courses')

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.content || []

            setCourses(data)
        } catch (err) {
            console.error(err)
            setError('Unable to load courses.')
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setSuccess('')
        setError('')

        if (!form.courseName.trim()) {
            setError('Course name is required.')
            return
        }

        if (!form.description.trim()) {
            setError('Course description is required.')
            return
        }

        if (!form.eligibility.trim()) {
            setError('Eligibility is required.')
            return
        }

        if (!form.fees) {
            setError('Fees are required.')
            return
        }

        try {
            setSaving(true)

            const payload = {
                courseName: form.courseName.trim(),
                description: form.description.trim(),
                eligibility: form.eligibility.trim(),
                fees: Number(form.fees),
            }

            await api.post('/api/courses', payload)

            setSuccess('Course added successfully.')

            setForm({
                courseName: '',
                description: '',
                eligibility: '',
                fees: '',
            })

            fetchCourses()
        } catch (err) {
            console.error(err)

            const message =
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Unable to add course.'

            setError(message)
        } finally {
            setSaving(false)
        }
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
        <div className="college-courses-page">

            <nav className="college-courses-navbar">

                <div>
                    <h2>CampusConnect</h2>
                    <span>College Portal</span>
                </div>

                <div className="college-courses-nav-actions">
                    <button
                        className="back-dashboard-btn"
                        onClick={() => navigate('/college/dashboard')}
                    >
                        ← Dashboard
                    </button>

                    <button
                        className="courses-logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>

            </nav>

            <main className="college-courses-content">

                <div className="college-courses-header">
                    <div>
                        <p>COURSE MANAGEMENT</p>

                        <h1>Manage Courses</h1>

                        <span>
              Add courses that students can discover and apply for.
            </span>
                    </div>
                </div>

                {success && (
                    <div className="courses-success-message">
                        {success}
                    </div>
                )}

                {error && (
                    <div className="courses-error-message">
                        {error}
                    </div>
                )}

                <section className="add-course-section">

                    <div className="section-title">
                        <div>
                            <h2>Add New Course</h2>
                            <p>
                                Enter the details of the course you want to offer.
                            </p>
                        </div>
                    </div>

                    <form
                        className="add-course-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="form-group">

                            <label>Course Name</label>

                            <input
                                type="text"
                                name="courseName"
                                value={form.courseName}
                                onChange={handleChange}
                                placeholder="e.g. B.Tech Computer Science"
                            />

                        </div>

                        <div className="form-group full-width">

                            <label>Description</label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe the course..."
                                rows="4"
                            />

                        </div>

                        <div className="form-group">

                            <label>Eligibility</label>

                            <input
                                type="text"
                                name="eligibility"
                                value={form.eligibility}
                                onChange={handleChange}
                                placeholder="e.g. 10+2 with Physics and Mathematics"
                            />

                        </div>

                        <div className="form-group">

                            <label>Fees</label>

                            <input
                                type="number"
                                name="fees"
                                value={form.fees}
                                onChange={handleChange}
                                placeholder="e.g. 120000"
                                min="0"
                            />

                        </div>

                        <div className="course-form-actions">

                            <button
                                type="submit"
                                disabled={saving}
                                className="add-course-btn"
                            >
                                {saving ? 'Adding Course...' : '+ Add Course'}
                            </button>

                        </div>

                    </form>

                </section>

                <section className="courses-list-section">

                    <div className="courses-list-header">
                        <div>
                            <h2>Courses on CampusConnect</h2>
                            <p>
                                Available course listings on the platform.
                            </p>
                        </div>

                        <button
                            onClick={fetchCourses}
                            className="refresh-courses-btn"
                        >
                            ↻ Refresh
                        </button>
                    </div>

                    {loading ? (
                        <div className="courses-loading">
                            Loading courses...
                        </div>
                    ) : courses.length === 0 ? (
                        <div className="no-courses">
                            <div>📚</div>
                            <h3>No courses found</h3>
                            <p>
                                Add your first course using the form above.
                            </p>
                        </div>
                    ) : (
                        <div className="courses-grid">

                            {courses.map((course, index) => (

                                <div
                                    className="college-course-card"
                                    key={course.id || index}
                                >

                                    <div className="course-card-top">
                                        <span className="course-icon">📘</span>

                                        <span className="course-id">
                      Course #{course.id || index + 1}
                    </span>
                                    </div>

                                    <h3>
                                        {course.courseName ||
                                            course.name ||
                                            'Unnamed Course'}
                                    </h3>

                                    <p className="course-description">
                                        {course.description ||
                                            'No description available.'}
                                    </p>

                                    <div className="course-details">

                                        <div>
                                            <strong>Eligibility</strong>
                                            <span>
                        {course.eligibility ||
                            'Not specified'}
                      </span>
                                        </div>

                                        <div>
                                            <strong>Fees</strong>
                                            <span>
                        {course.fees !== undefined &&
                        course.fees !== null
                            ? `₹${course.fees}`
                            : 'Not specified'}
                      </span>
                                        </div>

                                    </div>

                                    {course.collegeName && (
                                        <div className="course-college-name">
                                            🏫 {course.collegeName}
                                        </div>
                                    )}

                                </div>

                            ))}

                        </div>
                    )}

                </section>

            </main>
        </div>
    )
}

export default CollegeCourses