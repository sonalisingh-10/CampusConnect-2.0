import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import './Explore.css'

function Explore() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const [courses, setCourses] = useState([])
    const [jobs, setJobs] = useState([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')

    /*
     * URL decides which category is active.
     *
     * /explore
     * /explore?type=colleges
     * /explore?type=courses
     * /explore?type=jobs
     * /explore?type=internships
     */

    const urlType = searchParams.get('type')

    const validTabs = [
        'all',
        'colleges',
        'courses',
        'jobs',
        'internships',
    ]

    const activeTab = validTabs.includes(urlType)
        ? urlType
        : 'all'

    /*
     * Load public courses and jobs
     */

    useEffect(() => {
        const loadExploreData = async () => {
            try {
                setLoading(true)
                setError('')

                const [coursesResponse, jobsResponse] =
                    await Promise.all([
                        api.get('/api/courses'),
                        api.get('/api/jobs'),
                    ])

                const coursesData = Array.isArray(
                    coursesResponse.data
                )
                    ? coursesResponse.data
                    : coursesResponse.data?.content || []

                const jobsData = Array.isArray(
                    jobsResponse.data
                )
                    ? jobsResponse.data
                    : jobsResponse.data?.content || []

                setCourses(coursesData)
                setJobs(jobsData)
            } catch (err) {
                console.error(err)

                setError(
                    err.response?.data?.message ||
                    err.response?.data?.error ||
                    'Unable to load CampusConnect data.'
                )
            } finally {
                setLoading(false)
            }
        }

        loadExploreData()
    }, [])

    /*
     * Change category
     */

    const changeTab = (tab) => {
        if (tab === 'all') {
            navigate('/explore')
            return
        }

        navigate(`/explore?type=${tab}`)
    }

    /*
     * Search helper
     */

    const matchesSearch = (values) => {
        const text = values
            .filter(Boolean)
            .join(' ')
            .toLowerCase()

        return text.includes(
            search.toLowerCase()
        )
    }

    /*
     * Create college list from courses.
     *
     * We are deriving colleges from course data
     * because public college listing endpoint
     * is not being used here.
     */

    const colleges = useMemo(() => {
        const collegeMap = new Map()

        courses.forEach((course) => {
            const collegeId =
                course.collegeId ||
                course.collegeProfileId ||
                course.college?.id ||
                course.college?.collegeId

            const collegeName =
                course.collegeName ||
                course.college?.collegeName ||
                course.college?.name

            if (!collegeName) {
                return
            }

            const key =
                collegeId || collegeName

            if (!collegeMap.has(String(key))) {
                collegeMap.set(
                    String(key),
                    {
                        id: collegeId || collegeName,
                        name: collegeName,
                        courses: [],
                    }
                )
            }

            collegeMap
                .get(String(key))
                .courses
                .push(course)
        })

        return Array.from(
            collegeMap.values()
        )
    }, [courses])

    /*
     * Filter courses
     */

    const filteredCourses = useMemo(() => {
        return courses.filter((course) => {
            const courseName =
                course.courseName ||
                course.name ||
                course.title

            const description =
                course.description

            const eligibility =
                course.eligibility ||
                course.eligibilityCriteria

            const collegeName =
                course.collegeName ||
                course.college?.collegeName ||
                course.college?.name

            return matchesSearch([
                courseName,
                description,
                eligibility,
                collegeName,
            ])
        })
    }, [courses, search])

    /*
     * Filter colleges
     */

    const filteredColleges = useMemo(() => {
        return colleges.filter((college) => {
            return matchesSearch([
                college.name,
            ])
        })
    }, [colleges, search])

    /*
     * Filter all jobs
     */

    const filteredJobs = useMemo(() => {
        return jobs.filter((job) => {
            const title =
                job.title ||
                job.jobTitle ||
                job.name

            const company =
                job.companyName ||
                job.company?.companyName ||
                job.company?.name

            const skills =
                job.requiredSkills ||
                job.skills

            const location =
                job.location

            return matchesSearch([
                title,
                company,
                skills,
                location,
            ])
        })
    }, [jobs, search])

    /*
     * Filter internships
     */

    const filteredInternships = useMemo(() => {
        return jobs.filter((job) => {
            const jobType = String(
                job.jobType ||
                job.type ||
                job.positionType ||
                ''
            ).toUpperCase()

            if (jobType !== 'INTERNSHIP') {
                return false
            }

            const title =
                job.title ||
                job.jobTitle ||
                job.name

            const company =
                job.companyName ||
                job.company?.companyName ||
                job.company?.name

            const skills =
                job.requiredSkills ||
                job.skills

            const location =
                job.location

            return matchesSearch([
                title,
                company,
                skills,
                location,
            ])
        })
    }, [jobs, search])

    /*
     * Apply action
     */

    const handleApply = (type, item) => {
        const token =
            localStorage.getItem('token')

        const role =
            localStorage.getItem('role')

        /*
         * COURSE
         */

        if (type === 'course') {
            const courseId =
                item.id ??
                item.courseId

            if (!courseId) {
                alert('Course ID is unavailable.')
                return
            }

            const target =
                `/student/courses?apply=${courseId}`

            /*
             * Guest
             */

            if (!token) {
                const shouldRegister =
                    window.confirm(
                        'You need a CampusConnect Student account to apply.\n\n' +
                        'Click OK to create an account.\n' +
                        'Click Cancel to login.'
                    )

                const encodedTarget =
                    encodeURIComponent(target)

                if (shouldRegister) {
                    navigate(
                        `/register/student?redirect=${encodedTarget}`
                    )
                } else {
                    navigate(
                        `/login?redirect=${encodedTarget}`
                    )
                }

                return
            }

            /*
             * Logged-in non-student
             */

            if (role !== 'STUDENT') {
                alert(
                    'Only a Student account can apply for courses.'
                )
                return
            }

            /*
             * Logged-in student
             */

            navigate(target)

            return
        }

        /*
         * JOB / INTERNSHIP
         */

        if (
            type === 'job' ||
            type === 'internship'
        ) {
            const jobId =
                item.id ??
                item.jobId

            if (!jobId) {
                alert('Job ID is unavailable.')
                return
            }

            const target =
                `/student/jobs?apply=${jobId}`

            /*
             * Guest
             */

            if (!token) {
                const shouldRegister =
                    window.confirm(
                        'You need a CampusConnect Student account to apply.\n\n' +
                        'Click OK to create an account.\n' +
                        'Click Cancel to login.'
                    )

                const encodedTarget =
                    encodeURIComponent(target)

                if (shouldRegister) {
                    navigate(
                        `/register/student?redirect=${encodedTarget}`
                    )
                } else {
                    navigate(
                        `/login?redirect=${encodedTarget}`
                    )
                }

                return
            }

            /*
             * Logged-in non-student
             */

            if (role !== 'STUDENT') {
                alert(
                    'Only a Student account can apply for jobs or internships.'
                )
                return
            }

            /*
             * Logged-in student
             */

            navigate(target)
        }
    }

    /*
     * Open college details
     */

    const openCollege = (college) => {
        const collegeId =
            college.id ||
            college.name

        navigate(
            `/colleges/${encodeURIComponent(
                collegeId
            )}`
        )
    }

    /*
     * Open course details
     */

    const openCourse = (course) => {
        const courseId =
            course.id ??
            course.courseId

        if (!courseId) {
            return
        }

        navigate(
            `/courses/${courseId}`
        )
    }

    /*
     * Open job details
     */

    const openJob = (job) => {
        const jobId =
            job.id ??
            job.jobId

        if (!jobId) {
            return
        }

        navigate(
            `/jobs/${jobId}`
        )
    }

    /*
     * Loading
     */

    if (loading) {
        return (
            <div className="explore-page">

                <nav className="explore-navbar">

                    <div
                        className="explore-logo"
                        onClick={() =>
                            navigate('/')
                        }
                    >
                        CampusConnect
                    </div>

                </nav>

                <div className="explore-loading">
                    Loading CampusConnect...
                </div>

            </div>
        )
    }

    return (
        <div className="explore-page">

            {/* =================================================
          NAVBAR
         ================================================= */}

            <nav className="explore-navbar">

                <div
                    className="explore-logo"
                    onClick={() =>
                        navigate('/')
                    }
                >
                    CampusConnect
                </div>

                <div className="explore-nav-links">

                    <button
                        className="active"
                        onClick={() =>
                            navigate('/explore')
                        }
                    >
                        Explore
                    </button>

                    <button
                        onClick={() =>
                            changeTab('colleges')
                        }
                    >
                        Colleges
                    </button>

                    <button
                        onClick={() =>
                            changeTab('courses')
                        }
                    >
                        Courses
                    </button>

                    <button
                        onClick={() =>
                            changeTab('jobs')
                        }
                    >
                        Jobs
                    </button>

                    <button
                        onClick={() =>
                            changeTab('internships')
                        }
                    >
                        Internships
                    </button>

                </div>

                <div className="explore-nav-actions">

                    <button
                        onClick={() =>
                            navigate('/login')
                        }
                    >
                        Login
                    </button>

                    <button
                        className="explore-register-btn"
                        onClick={() =>
                            navigate('/register')
                        }
                    >
                        Register
                    </button>

                </div>

            </nav>


            {/* =================================================
          HERO
         ================================================= */}

            <section className="explore-hero">

                <div className="explore-hero-content">

          <span className="explore-eyebrow">
            CAMPUSCONNECT
          </span>

                    <h1>
                        Explore.
                        <br />
                        Apply.
                        <br />
                        Connect.
                    </h1>

                    <p>
                        Discover colleges, courses, jobs
                        and internships — all in one place.
                    </p>

                </div>

                <div className="explore-hero-stats">

                    <div>
                        <strong>
                            {colleges.length}
                        </strong>

                        <span>
              Colleges
            </span>
                    </div>

                    <div>
                        <strong>
                            {courses.length}
                        </strong>

                        <span>
              Courses
            </span>
                    </div>

                    <div>
                        <strong>
                            {jobs.length}
                        </strong>

                        <span>
              Opportunities
            </span>
                    </div>

                </div>

            </section>


            {/* =================================================
          MAIN
         ================================================= */}

            <main className="explore-container">

                {/* SEARCH */}

                <div className="explore-search-section">

                    <div className="explore-search-box">

            <span>
              🔍
            </span>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder={
                                activeTab === 'colleges'
                                    ? 'Search colleges...'
                                    : activeTab === 'courses'
                                        ? 'Search courses...'
                                        : activeTab === 'jobs'
                                            ? 'Search jobs...'
                                            : activeTab === 'internships'
                                                ? 'Search internships...'
                                                : 'Search colleges, courses, jobs, internships...'
                            }
                        />

                    </div>

                </div>


                {/* TABS */}

                <div className="explore-tabs">

                    <button
                        className={
                            activeTab === 'all'
                                ? 'active'
                                : ''
                        }
                        onClick={() =>
                            changeTab('all')
                        }
                    >
                        All
                    </button>

                    <button
                        className={
                            activeTab === 'colleges'
                                ? 'active'
                                : ''
                        }
                        onClick={() =>
                            changeTab('colleges')
                        }
                    >
                        Colleges
                    </button>

                    <button
                        className={
                            activeTab === 'courses'
                                ? 'active'
                                : ''
                        }
                        onClick={() =>
                            changeTab('courses')
                        }
                    >
                        Courses
                    </button>

                    <button
                        className={
                            activeTab === 'jobs'
                                ? 'active'
                                : ''
                        }
                        onClick={() =>
                            changeTab('jobs')
                        }
                    >
                        Jobs
                    </button>

                    <button
                        className={
                            activeTab === 'internships'
                                ? 'active'
                                : ''
                        }
                        onClick={() =>
                            changeTab('internships')
                        }
                    >
                        Internships
                    </button>

                </div>


                {/* ERROR */}

                {error && (
                    <div className="explore-error">
                        {error}
                    </div>
                )}


                {/* =================================================
            ALL TAB
           ================================================= */}

                {activeTab === 'all' && (
                    <>

                        {/* COLLEGES */}

                        <section className="explore-section">

                            <div className="explore-section-heading">

                                <div>
                  <span>
                    EDUCATION
                  </span>

                                    <h2>
                                        Featured Colleges
                                    </h2>
                                </div>

                                <button
                                    onClick={() =>
                                        changeTab('colleges')
                                    }
                                >
                                    View All →
                                </button>

                            </div>

                            {filteredColleges.length === 0 ? (

                                <div className="explore-empty">
                                    No colleges found.
                                </div>

                            ) : (

                                <div className="explore-grid">

                                    {filteredColleges
                                        .slice(0, 6)
                                        .map((college) => (

                                            <div
                                                className="explore-card college-card"
                                                key={college.id}
                                                onClick={() =>
                                                    openCollege(college)
                                                }
                                            >

                                                <div className="explore-card-icon">
                                                    🎓
                                                </div>

                                                <h3>
                                                    {college.name}
                                                </h3>

                                                <p>
                                                    {college.courses.length}{' '}
                                                    {college.courses.length === 1
                                                        ? 'course'
                                                        : 'courses'}{' '}
                                                    available
                                                </p>

                                                <span className="explore-view-link">
                          View College →
                        </span>

                                            </div>

                                        ))}

                                </div>

                            )}

                        </section>


                        {/* COURSES */}

                        <section className="explore-section">

                            <div className="explore-section-heading">

                                <div>
                  <span>
                    EDUCATION
                  </span>

                                    <h2>
                                        Popular Courses
                                    </h2>
                                </div>

                                <button
                                    onClick={() =>
                                        changeTab('courses')
                                    }
                                >
                                    View All →
                                </button>

                            </div>

                            {filteredCourses.length === 0 ? (

                                <div className="explore-empty">
                                    No courses found.
                                </div>

                            ) : (

                                <div className="explore-grid">

                                    {filteredCourses
                                        .slice(0, 6)
                                        .map((course) => {

                                            const courseId =
                                                course.id ??
                                                course.courseId

                                            const name =
                                                course.courseName ||
                                                course.name ||
                                                course.title ||
                                                'Course'

                                            const college =
                                                course.collegeName ||
                                                course.college?.collegeName ||
                                                course.college?.name ||
                                                'College'

                                            const eligibility =
                                                course.eligibility ||
                                                course.eligibilityCriteria ||
                                                'Eligibility not specified'

                                            return (
                                                <div
                                                    className="explore-card"
                                                    key={courseId}
                                                >

                                                    <div className="explore-card-icon">
                                                        📚
                                                    </div>

                                                    <h3>
                                                        {name}
                                                    </h3>

                                                    <p>
                                                        {college}
                                                    </p>

                                                    <small>
                                                        {eligibility}
                                                    </small>

                                                    <div className="explore-card-actions">

                                                        <button
                                                            onClick={() =>
                                                                openCourse(course)
                                                            }
                                                        >
                                                            View Details
                                                        </button>

                                                        <button
                                                            className="primary"
                                                            onClick={() =>
                                                                handleApply(
                                                                    'course',
                                                                    course
                                                                )
                                                            }
                                                        >
                                                            Apply
                                                        </button>

                                                    </div>

                                                </div>
                                            )
                                        })}

                                </div>

                            )}

                        </section>


                        {/* JOBS */}

                        <section className="explore-section">

                            <div className="explore-section-heading">

                                <div>
                  <span>
                    CAREERS
                  </span>

                                    <h2>
                                        Latest Opportunities
                                    </h2>
                                </div>

                                <button
                                    onClick={() =>
                                        changeTab('jobs')
                                    }
                                >
                                    View All →
                                </button>

                            </div>

                            {filteredJobs.length === 0 ? (

                                <div className="explore-empty">
                                    No opportunities found.
                                </div>

                            ) : (

                                <div className="explore-grid">

                                    {filteredJobs
                                        .slice(0, 6)
                                        .map((job) => {

                                            const jobId =
                                                job.id ??
                                                job.jobId

                                            const title =
                                                job.title ||
                                                job.jobTitle ||
                                                job.name ||
                                                'Opportunity'

                                            const company =
                                                job.companyName ||
                                                job.company?.companyName ||
                                                job.company?.name ||
                                                'Company'

                                            const type =
                                                String(
                                                    job.jobType ||
                                                    job.type ||
                                                    job.positionType ||
                                                    'JOB'
                                                ).toUpperCase()

                                            const location =
                                                job.location ||
                                                'Location not specified'

                                            return (
                                                <div
                                                    className="explore-card"
                                                    key={jobId}
                                                >

                                                    <div className="explore-card-top">

                            <span className="explore-type-badge">
                              {type === 'INTERNSHIP'
                                  ? 'INTERNSHIP'
                                  : 'JOB'}
                            </span>

                                                    </div>

                                                    <div className="explore-card-icon">
                                                        💼
                                                    </div>

                                                    <h3>
                                                        {title}
                                                    </h3>

                                                    <p>
                                                        {company}
                                                    </p>

                                                    <small>
                                                        📍 {location}
                                                    </small>

                                                    <div className="explore-card-actions">

                                                        <button
                                                            onClick={() =>
                                                                openJob(job)
                                                            }
                                                        >
                                                            View Details
                                                        </button>

                                                        <button
                                                            className="primary"
                                                            onClick={() =>
                                                                handleApply(
                                                                    type === 'INTERNSHIP'
                                                                        ? 'internship'
                                                                        : 'job',
                                                                    job
                                                                )
                                                            }
                                                        >
                                                            Apply
                                                        </button>

                                                    </div>

                                                </div>
                                            )
                                        })}

                                </div>

                            )}

                        </section>

                    </>
                )}


                {/* =================================================
            COLLEGES TAB
           ================================================= */}

                {activeTab === 'colleges' && (

                    <section className="explore-section">

                        <div className="explore-section-heading">

                            <div>
                <span>
                  EDUCATION
                </span>

                                <h2>
                                    Colleges
                                </h2>
                            </div>

                        </div>

                        {filteredColleges.length === 0 ? (

                            <div className="explore-empty">
                                No colleges found.
                            </div>

                        ) : (

                            <div className="explore-grid">

                                {filteredColleges.map(
                                    (college) => (

                                        <div
                                            className="explore-card college-card"
                                            key={college.id}
                                            onClick={() =>
                                                openCollege(college)
                                            }
                                        >

                                            <div className="explore-card-icon">
                                                🎓
                                            </div>

                                            <h3>
                                                {college.name}
                                            </h3>

                                            <p>
                                                {college.courses.length}{' '}
                                                {college.courses.length === 1
                                                    ? 'course'
                                                    : 'courses'}{' '}
                                                available
                                            </p>

                                            <span className="explore-view-link">
                        View College →
                      </span>

                                        </div>

                                    )
                                )}

                            </div>

                        )}

                    </section>

                )}


                {/* =================================================
            COURSES TAB
           ================================================= */}

                {activeTab === 'courses' && (

                    <section className="explore-section">

                        <div className="explore-section-heading">

                            <div>
                <span>
                  EDUCATION
                </span>

                                <h2>
                                    Courses
                                </h2>
                            </div>

                        </div>

                        {filteredCourses.length === 0 ? (

                            <div className="explore-empty">
                                No courses found.
                            </div>

                        ) : (

                            <div className="explore-grid">

                                {filteredCourses.map(
                                    (course) => {

                                        const courseId =
                                            course.id ??
                                            course.courseId

                                        const name =
                                            course.courseName ||
                                            course.name ||
                                            course.title ||
                                            'Course'

                                        const college =
                                            course.collegeName ||
                                            course.college?.collegeName ||
                                            course.college?.name ||
                                            'College'

                                        return (
                                            <div
                                                className="explore-card"
                                                key={courseId}
                                            >

                                                <div className="explore-card-icon">
                                                    📚
                                                </div>

                                                <h3>
                                                    {name}
                                                </h3>

                                                <p>
                                                    {college}
                                                </p>

                                                <div className="explore-card-actions">

                                                    <button
                                                        onClick={() =>
                                                            openCourse(course)
                                                        }
                                                    >
                                                        View Details
                                                    </button>

                                                    <button
                                                        className="primary"
                                                        onClick={() =>
                                                            handleApply(
                                                                'course',
                                                                course
                                                            )
                                                        }
                                                    >
                                                        Apply
                                                    </button>

                                                </div>

                                            </div>
                                        )
                                    }
                                )}

                            </div>

                        )}

                    </section>

                )}


                {/* =================================================
            JOBS TAB
           ================================================= */}

                {activeTab === 'jobs' && (

                    <section className="explore-section">

                        <div className="explore-section-heading">

                            <div>
                <span>
                  CAREERS
                </span>

                                <h2>
                                    Jobs
                                </h2>
                            </div>

                        </div>

                        {filteredJobs.filter((job) => {

                            const type =
                                String(
                                    job.jobType ||
                                    job.type ||
                                    job.positionType ||
                                    'JOB'
                                ).toUpperCase()

                            return type !== 'INTERNSHIP'

                        }).length === 0 ? (

                            <div className="explore-empty">
                                No jobs found.
                            </div>

                        ) : (

                            <div className="explore-grid">

                                {filteredJobs
                                    .filter((job) => {

                                        const type =
                                            String(
                                                job.jobType ||
                                                job.type ||
                                                job.positionType ||
                                                'JOB'
                                            ).toUpperCase()

                                        return type !== 'INTERNSHIP'

                                    })
                                    .map((job) => {

                                        const jobId =
                                            job.id ??
                                            job.jobId

                                        const title =
                                            job.title ||
                                            job.jobTitle ||
                                            job.name ||
                                            'Job'

                                        const company =
                                            job.companyName ||
                                            job.company?.companyName ||
                                            job.company?.name ||
                                            'Company'

                                        return (
                                            <div
                                                className="explore-card"
                                                key={jobId}
                                            >

                                                <div className="explore-card-icon">
                                                    💼
                                                </div>

                                                <h3>
                                                    {title}
                                                </h3>

                                                <p>
                                                    {company}
                                                </p>

                                                <small>
                                                    📍{' '}
                                                    {job.location ||
                                                        'Location not specified'}
                                                </small>

                                                <div className="explore-card-actions">

                                                    <button
                                                        onClick={() =>
                                                            openJob(job)
                                                        }
                                                    >
                                                        View Details
                                                    </button>

                                                    <button
                                                        className="primary"
                                                        onClick={() =>
                                                            handleApply(
                                                                'job',
                                                                job
                                                            )
                                                        }
                                                    >
                                                        Apply
                                                    </button>

                                                </div>

                                            </div>
                                        )
                                    })}

                            </div>

                        )}

                    </section>

                )}


                {/* =================================================
            INTERNSHIPS TAB
           ================================================= */}

                {activeTab === 'internships' && (

                    <section className="explore-section">

                        <div className="explore-section-heading">

                            <div>
                <span>
                  CAREERS
                </span>

                                <h2>
                                    Internships
                                </h2>
                            </div>

                        </div>

                        {filteredInternships.length === 0 ? (

                            <div className="explore-empty">
                                No internships found.
                            </div>

                        ) : (

                            <div className="explore-grid">

                                {filteredInternships.map(
                                    (job) => {

                                        const jobId =
                                            job.id ??
                                            job.jobId

                                        const title =
                                            job.title ||
                                            job.jobTitle ||
                                            job.name ||
                                            'Internship'

                                        const company =
                                            job.companyName ||
                                            job.company?.companyName ||
                                            job.company?.name ||
                                            'Company'

                                        return (
                                            <div
                                                className="explore-card"
                                                key={jobId}
                                            >

                                                <div className="explore-card-icon">
                                                    💻
                                                </div>

                                                <span className="explore-type-badge">
                          INTERNSHIP
                        </span>

                                                <h3>
                                                    {title}
                                                </h3>

                                                <p>
                                                    {company}
                                                </p>

                                                <small>
                                                    📍{' '}
                                                    {job.location ||
                                                        'Location not specified'}
                                                </small>

                                                <div className="explore-card-actions">

                                                    <button
                                                        onClick={() =>
                                                            openJob(job)
                                                        }
                                                    >
                                                        View Details
                                                    </button>

                                                    <button
                                                        className="primary"
                                                        onClick={() =>
                                                            handleApply(
                                                                'internship',
                                                                job
                                                            )
                                                        }
                                                    >
                                                        Apply
                                                    </button>

                                                </div>

                                            </div>
                                        )
                                    }
                                )}

                            </div>

                        )}

                    </section>

                )}

            </main>


            {/* =================================================
          AI SECTION
         ================================================= */}

            <section className="explore-ai-section">

                <div>

          <span>
            CAMPUSCONNECT AI
          </span>

                    <h2>
                        Need help choosing?
                    </h2>

                    <p>
                        Ask our AI assistant about courses,
                        colleges, opportunities and more.
                    </p>

                </div>

                <button
                    onClick={() => {
                        const token =
                            localStorage.getItem('token')

                        if (!token) {
                            const goToLogin =
                                window.confirm(
                                    'Please login to use the AI Assistant.\n\n' +
                                    'Click OK to login.'
                                )

                            if (goToLogin) {
                                navigate('/login')
                            }

                            return
                        }

                        navigate('/ai-assistant')
                    }}
                >
                    Try AI Assistant →
                </button>

            </section>


            {/* =================================================
          FOOTER
         ================================================= */}

            <footer className="explore-footer">

                <div>

                    <strong>
                        CampusConnect
                    </strong>

                    <p>
                        Explore education and career
                        opportunities in one place.
                    </p>

                </div>

                <div className="explore-footer-links">

                    <button
                        onClick={() =>
                            navigate('/explore')
                        }
                    >
                        Explore
                    </button>

                    <button
                        onClick={() =>
                            navigate('/courses')
                        }
                    >
                        Courses
                    </button>

                    <button
                        onClick={() =>
                            navigate('/jobs')
                        }
                    >
                        Jobs
                    </button>

                    <button
                        onClick={() =>
                            navigate('/internships')
                        }
                    >
                        Internships
                    </button>

                </div>

                <p className="explore-footer-copy">
                    © {new Date().getFullYear()} CampusConnect
                </p>

            </footer>

        </div>
    )
}

export default Explore