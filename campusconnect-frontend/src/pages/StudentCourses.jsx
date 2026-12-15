import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import './StudentCourses.css'

function StudentCourses() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const [courses, setCourses] = useState([])
    const [profile, setProfile] = useState(null)

    const [loading, setLoading] = useState(true)
    const [applying, setApplying] = useState(false)

    const [search, setSearch] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        loadData()
    }, [])

    useEffect(() => {
        const applyId = searchParams.get('apply')

        if (
            applyId &&
            courses.length > 0 &&
            profile
        ) {
            const course = courses.find(
                (item) =>
                    String(item.id ?? item.courseId) ===
                    String(applyId)
            )

            if (course) {
                submitApplication(course)
            }
        }
    }, [courses, profile, searchParams])

    const loadData = async () => {
        setLoading(true)
        setError('')

        try {
            const [coursesResponse, profileResponse] =
                await Promise.all([
                    api.get('/api/courses'),
                    api.get('/api/students/profile'),
                ])

            const courseData =
                Array.isArray(coursesResponse.data)
                    ? coursesResponse.data
                    : coursesResponse.data?.content ||
                    coursesResponse.data?.courses ||
                    coursesResponse.data?.data ||
                    []

            setCourses(courseData)
            setProfile(profileResponse.data)
        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                'Unable to load courses.'
            )
        } finally {
            setLoading(false)
        }
    }

    const getStudentId = () => {
        return (
            profile?.id ||
            profile?.studentId ||
            profile?.student?.id
        )
    }

    const getCollegeId = (course) => {
        return (
            course.collegeId ||
            course.collegeProfileId ||
            course.college?.id ||
            course.collegeProfile?.id
        )
    }

    const submitApplication = async (course) => {
        if (applying) return

        const studentId = getStudentId()
        const collegeId = getCollegeId(course)
        const courseId = course.id ?? course.courseId

        if (!studentId) {
            setError(
                'Student profile information is unavailable.'
            )
            return
        }

        if (!collegeId) {
            setError(
                'College information is unavailable for this course.'
            )
            return
        }

        if (!courseId) {
            setError('Course ID is unavailable.')
            return
        }

        setApplying(true)
        setError('')
        setSuccess('')

        try {
            await api.post(
                '/api/admission-applications',
                {
                    studentId,
                    collegeId,
                    courseId,
                }
            )

            setSuccess(
                `Application submitted successfully for ${
                    course.courseName ||
                    course.name ||
                    course.title ||
                    'this course'
                }.`
            )

            navigate('/student/applications', {
                replace: true,
            })
        } catch (err) {
            console.error(err)

            const message =
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Unable to submit admission application.'

            setError(message)

            // Remove ?apply=... after processing
            navigate('/student/courses', {
                replace: true,
            })
        } finally {
            setApplying(false)
        }
    }

    const filteredCourses = courses.filter((course) => {
        const query = search.toLowerCase().trim()

        if (!query) return true

        const text = [
            course.courseName,
            course.name,
            course.description,
            course.eligibility,
            course.collegeName,
            course.college?.name,
        ]
            .join(' ')
            .toLowerCase()

        return text.includes(query)
    })

    const logout = () => {
        localStorage.clear()
        navigate('/login')
    }

    return (
        <div className="student-courses-page">

            <nav className="student-page-navbar">

                <div
                    className="student-page-brand"
                    onClick={() =>
                        navigate('/student/dashboard')
                    }
                >
                    <div className="student-page-logo">
                        CC
                    </div>

                    <div>
                        <h2>CampusConnect</h2>
                        <span>Student Portal</span>
                    </div>
                </div>

                <div className="student-page-nav-actions">

                    <button
                        onClick={() => navigate('/explore')}
                    >
                        Explore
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
                            navigate('/student/dashboard')
                        }
                    >
                        Dashboard
                    </button>

                    <button
                        className="student-page-logout"
                        onClick={logout}
                    >
                        Logout
                    </button>

                </div>

            </nav>

            <main className="student-courses-container">

                <div className="student-courses-header">

                    <div>
                        <span>ACADEMIC DISCOVERY</span>

                        <h1>Explore Courses</h1>

                        <p>
                            Find courses and apply for admission through
                            CampusConnect.
                        </p>
                    </div>

                    <div className="student-course-search">
                        🔎

                        <input
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search courses..."
                        />
                    </div>

                </div>

                {error && (
                    <div className="course-message error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="course-message success">
                        {success}
                    </div>
                )}

                {applying && (
                    <div className="course-message processing">
                        Submitting your application...
                    </div>
                )}

                {loading ? (
                    <div className="courses-loading">
                        Loading courses...
                    </div>
                ) : filteredCourses.length === 0 ? (
                    <div className="courses-empty">
                        No courses found.
                    </div>
                ) : (
                    <div className="student-course-grid">

                        {filteredCourses.map((course, index) => {

                            const courseId =
                                course.id ?? course.courseId

                            const collegeName =
                                course.collegeName ||
                                course.college?.name ||
                                course.collegeProfile?.collegeName ||
                                'College'

                            return (
                                <div
                                    className="student-course-card"
                                    key={courseId || index}
                                >

                                    <div className="course-card-icon">
                                        🎓
                                    </div>

                                    <h3>
                                        {course.courseName ||
                                            course.name ||
                                            course.title ||
                                            'Course'}
                                    </h3>

                                    <p className="course-college">
                                        🏫 {collegeName}
                                    </p>

                                    <div className="course-card-info">

                                        <div>
                                            <span>Eligibility</span>

                                            <strong>
                                                {course.eligibility ||
                                                    'Not specified'}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Fees</span>

                                            <strong>
                                                {course.fees
                                                    ? `₹${course.fees}`
                                                    : 'Not specified'}
                                            </strong>
                                        </div>

                                    </div>

                                    {course.description && (
                                        <p className="course-card-description">
                                            {course.description}
                                        </p>
                                    )}

                                    <div className="course-card-actions">

                                        <button
                                            className="course-view-btn"
                                            onClick={() =>
                                                navigate(
                                                    `/courses/${courseId}`
                                                )
                                            }
                                        >
                                            View Details
                                        </button>

                                        <button
                                            className="course-apply-btn"
                                            disabled={applying}
                                            onClick={() =>
                                                submitApplication(course)
                                            }
                                        >
                                            {applying
                                                ? 'Applying...'
                                                : 'Apply Now'}
                                        </button>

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

export default StudentCourses