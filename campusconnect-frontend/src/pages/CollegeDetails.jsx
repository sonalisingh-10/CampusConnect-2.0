import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api'
import './DetailsPages.css'

function CollegeDetails() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [college, setCollege] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadCollege = async () => {
            try {
                const response = await api.get('/api/courses')

                const courses = Array.isArray(response.data)
                    ? response.data
                    : response.data?.content ||
                    response.data?.courses ||
                    response.data?.data ||
                    []

                const groups = new Map()

                courses.forEach((course) => {
                    const collegeId =
                        course.collegeId ||
                        course.college?.id ||
                        course.collegeProfileId

                    const collegeName =
                        course.collegeName ||
                        course.college?.name ||
                        course.college?.collegeName ||
                        course.collegeProfile?.collegeName

                    if (!collegeName) return

                    const key = String(
                        collegeId || collegeName
                    )

                    if (!groups.has(key)) {
                        groups.set(key, {
                            id: collegeId || key,
                            name: collegeName,
                            courses: [],
                        })
                    }

                    groups.get(key).courses.push(course)
                })

                const foundCollege = Array.from(
                    groups.values()
                ).find(
                    (item) =>
                        String(item.id) === String(id) ||
                        String(item.name) === decodeURIComponent(id)
                )

                if (!foundCollege) {
                    setError('College not found.')
                    return
                }

                setCollege(foundCollege)
            } catch (err) {
                console.error('College details error:', err)
                setError('Unable to load college details.')
            } finally {
                setLoading(false)
            }
        }

        loadCollege()
    }, [id])

    if (loading) {
        return (
            <div className="details-page">
                <div className="details-loading">
                    Loading college details...
                </div>
            </div>
        )
    }

    if (error || !college) {
        return (
            <div className="details-page">
                <div className="details-error">

                    <h2>
                        {error || 'College not found.'}
                    </h2>

                    <button
                        onClick={() =>
                            navigate('/explore?type=colleges')
                        }
                    >
                        ← Back to Colleges
                    </button>

                </div>
            </div>
        )
    }

    return (
        <div className="details-page">

            <nav className="details-navbar">

                <div
                    className="details-brand"
                    onClick={() => navigate('/')}
                >
                    <div className="details-logo">CC</div>

                    <div>
                        <h2>CampusConnect</h2>
                        <span>Explore • Apply • Connect</span>
                    </div>
                </div>

                <div className="details-nav-actions">

                    <button
                        className="details-back-btn"
                        onClick={() =>
                            navigate('/explore?type=colleges')
                        }
                    >
                        ← Back to Colleges
                    </button>

                    {!localStorage.getItem('token') && (
                        <button
                            className="details-login-btn"
                            onClick={() => navigate('/login')}
                        >
                            Login
                        </button>
                    )}

                </div>

            </nav>

            <main className="details-container">

                <div className="details-breadcrumb">
                    Explore / Colleges / {college.name}
                </div>

                <section className="details-hero-card">

                    <div className="details-main-info">

                        <div className="large-details-icon">
                            🏫
                        </div>

                        <div>
              <span className="details-label">
                COLLEGE
              </span>

                            <h1>{college.name}</h1>

                            <p className="details-college">
                                🎓 {college.courses.length} course
                                {college.courses.length !== 1
                                    ? 's'
                                    : ''}{' '}
                                available
                            </p>
                        </div>

                    </div>

                </section>

                <section className="details-content-card full-width-details">

                    <h2>Available Courses</h2>

                    <p className="details-description">
                        Explore the courses currently listed for this college
                        on CampusConnect.
                    </p>

                    <div className="college-course-details-grid">

                        {college.courses.map((course, index) => {

                            const courseId =
                                course.id ??
                                course.courseId

                            return (
                                <div
                                    className="college-course-details-card"
                                    key={courseId || index}
                                >

                                    <div className="course-details-icon">
                                        🎓
                                    </div>

                                    <h3>
                                        {course.courseName ||
                                            course.name ||
                                            course.title ||
                                            'Course'}
                                    </h3>

                                    {course.description && (
                                        <p>
                                            {course.description}
                                        </p>
                                    )}

                                    <div className="small-course-info">

                                        <div>
                                            <span>Eligibility</span>

                                            <strong>
                                                {course.eligibility ||
                                                    course.eligibilityCriteria ||
                                                    'Not specified'}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Fees</span>

                                            <strong>
                                                {course.fees !== undefined &&
                                                course.fees !== null &&
                                                course.fees !== ''
                                                    ? `₹${course.fees}`
                                                    : 'Not specified'}
                                            </strong>
                                        </div>

                                    </div>

                                    <div className="college-course-actions">

                                        {courseId != null && (
                                            <button
                                                className="outline-action"
                                                onClick={() =>
                                                    navigate(
                                                        `/courses/${courseId}`
                                                    )
                                                }
                                            >
                                                View Course
                                            </button>
                                        )}

                                        {courseId != null && (
                                            <button
                                                className="solid-action"
                                                onClick={() =>
                                                    navigate(
                                                        `/courses/${courseId}`
                                                    )
                                                }
                                            >
                                                Apply →
                                            </button>
                                        )}

                                    </div>

                                </div>
                            )
                        })}

                    </div>

                </section>

            </main>
        </div>
    )
}

export default CollegeDetails