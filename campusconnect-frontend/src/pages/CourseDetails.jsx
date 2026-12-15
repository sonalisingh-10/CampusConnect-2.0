import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api'
import './DetailsPages.css'

function CourseDetails() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [course, setCourse] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                setLoading(true)
                setError('')

                const response = await api.get('/api/courses')

                const courses = Array.isArray(response.data)
                    ? response.data
                    : response.data?.content || []

                const foundCourse = courses.find(
                    (item) =>
                        String(item.id ?? item.courseId) === String(id)
                )

                if (!foundCourse) {
                    setError('Course not found.')
                    return
                }

                setCourse(foundCourse)
            } catch (err) {
                console.error(err)
                setError(
                    err.response?.data?.message ||
                    'Unable to load course details.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchCourse()
    }, [id])

    const handleApply = () => {
        const token = localStorage.getItem('token')
        const role = localStorage.getItem('role')

        const courseId = course?.id ?? course?.courseId

        if (!courseId) {
            alert('Course ID is unavailable.')
            return
        }

        /*
          StudentCourses page already supports:
          /student/courses?apply=COURSE_ID

          So after login/register we directly send the student
          to that page and the application is submitted automatically.
        */
        const target = `/student/courses?apply=${courseId}`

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
                'Only a Student account can apply for courses.'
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
                    Loading course details...
                </div>
            </div>
        )
    }

    if (error || !course) {
        return (
            <div className="details-page">
                <div className="details-error">
                    {error || 'Course not found.'}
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

    const courseId = course.id ?? course.courseId

    const courseName =
        course.courseName ||
        course.name ||
        course.title ||
        'Course'

    const description =
        course.description ||
        'No course description available.'

    const eligibility =
        course.eligibility ||
        course.eligibilityCriteria ||
        'Not specified'

    const fees =
        course.fees ??
        course.courseFees ??
        'Not specified'

    const collegeName =
        course.collegeName ||
        course.college?.collegeName ||
        course.college?.name ||
        'College information unavailable'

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
                COURSE
              </span>

                            <h1>{courseName}</h1>

                            <p className="details-subtitle">
                                {collegeName}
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
                        <h2>Course Overview</h2>

                        <p>{description}</p>
                    </div>

                    <div className="details-info-grid">

                        <div className="details-info-box">
                            <span>College</span>
                            <strong>{collegeName}</strong>
                        </div>

                        <div className="details-info-box">
                            <span>Eligibility</span>
                            <strong>{eligibility}</strong>
                        </div>

                        <div className="details-info-box">
                            <span>Fees</span>
                            <strong>{fees}</strong>
                        </div>

                        <div className="details-info-box">
                            <span>Course ID</span>
                            <strong>{courseId}</strong>
                        </div>

                    </div>

                    <div className="details-section">
                        <h2>How to Apply</h2>

                        <p>
                            Explore this course publicly. To submit an
                            admission application, you need a CampusConnect
                            Student account.
                        </p>

                        <button
                            className="details-apply-btn secondary"
                            onClick={handleApply}
                        >
                            Apply for this Course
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

export default CourseDetails