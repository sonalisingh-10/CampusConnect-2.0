import { Navigate, Route, Routes } from 'react-router-dom'

// Public Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import StudentRegister from './pages/StudentRegister'
import CollegeRegister from './pages/CollegeRegister'
import RecruiterRegister from './pages/RecruiterRegister'

// Public Explore + Details
import Explore from './pages/Explore'
import CollegeDetails from './pages/CollegeDetails'
import CourseDetails from './pages/CourseDetails'
import JobDetails from './pages/JobDetails'

// Student Pages
import StudentDashboard from './pages/StudentDashboard'
import StudentProfile from './pages/StudentProfile'
import StudentCourses from './pages/StudentCourses'
import StudentJobs from './pages/StudentJobs'
import StudentApplications from './pages/StudentApplications'
import AIAssistant from './pages/AIAssistant'

// College Pages
import CollegeDashboard from './pages/CollegeDashboard'
import CollegeCourses from './pages/CollegeCourses'
import CollegeApplications from './pages/CollegeApplications'
import CollegeKnowledge from './pages/CollegeKnowledge'

// Recruiter Pages
import RecruiterDashboard from './pages/RecruiterDashboard'
import RecruiterPostJob from './pages/RecruiterPostJob'
import RecruiterJobs from './pages/RecruiterJobs'
import RecruiterApplicants from './pages/RecruiterApplicants'
import RecruiterKnowledge from './pages/RecruiterKnowledge'

// Admin Pages
import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import AdminCommissions from './pages/AdminCommissions'
import AdminKnowledge from './pages/AdminKnowledge'

// Route Protection
import ProtectedRoute from './components/ProtectedRoute'


function NotFound() {
    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '30px',
                textAlign: 'center',
            }}
        >
            <h1>404</h1>

            <h2>Page Not Found</h2>

            <p>
                The page you are looking for does not exist.
            </p>

            <a
                href="/explore"
                style={{
                    marginTop: '20px',
                    padding: '12px 22px',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    background: '#111827',
                    color: '#ffffff',
                }}
            >
                Explore CampusConnect
            </a>
        </div>
    )
}


function App() {
    return (
        <Routes>

            {/* =====================================================
          PUBLIC ROUTES
          Anyone can access these without login
         ===================================================== */}

            <Route
                path="/"
                element={<Home />}
            />

            <Route
                path="/explore"
                element={<Explore />}
            />

            {/* Public category routes */}

            <Route
                path="/colleges"
                element={<Explore />}
            />

            <Route
                path="/courses"
                element={<Explore />}
            />

            <Route
                path="/jobs"
                element={<Explore />}
            />

            <Route
                path="/internships"
                element={<Explore />}
            />

            {/* Public detail pages */}

            <Route
                path="/colleges/:id"
                element={<CollegeDetails />}
            />

            <Route
                path="/courses/:id"
                element={<CourseDetails />}
            />

            <Route
                path="/jobs/:id"
                element={<JobDetails />}
            />

            {/* =====================================================
          AUTHENTICATION ROUTES
         ===================================================== */}

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/register"
                element={<Register />}
            />

            <Route
                path="/register/student"
                element={<StudentRegister />}
            />

            <Route
                path="/register/college"
                element={<CollegeRegister />}
            />

            <Route
                path="/register/recruiter"
                element={<RecruiterRegister />}
            />


            {/* =====================================================
          STUDENT ROUTES
         ===================================================== */}

            <Route
                element={
                    <ProtectedRoute allowedRole="STUDENT" />
                }
            >

                <Route
                    path="/student/dashboard"
                    element={<StudentDashboard />}
                />

                <Route
                    path="/student/profile"
                    element={<StudentProfile />}
                />

                <Route
                    path="/student/courses"
                    element={<StudentCourses />}
                />

                <Route
                    path="/student/jobs"
                    element={<StudentJobs />}
                />

                <Route
                    path="/student/applications"
                    element={<StudentApplications />}
                />

                <Route
                    path="/ai-assistant"
                    element={<AIAssistant />}
                />

            </Route>


            {/* =====================================================
          COLLEGE ROUTES
         ===================================================== */}

            <Route
                element={
                    <ProtectedRoute allowedRole="COLLEGE" />
                }
            >

                <Route
                    path="/college/dashboard"
                    element={<CollegeDashboard />}
                />

                <Route
                    path="/college/courses"
                    element={<CollegeCourses />}
                />

                <Route
                    path="/college/applications"
                    element={<CollegeApplications />}
                />

                <Route
                    path="/college/knowledge"
                    element={<CollegeKnowledge />}
                />

            </Route>


            {/* =====================================================
          RECRUITER ROUTES
         ===================================================== */}

            <Route
                element={
                    <ProtectedRoute allowedRole="RECRUITER" />
                }
            >

                <Route
                    path="/recruiter/dashboard"
                    element={<RecruiterDashboard />}
                />

                <Route
                    path="/recruiter/post-job"
                    element={<RecruiterPostJob />}
                />

                <Route
                    path="/recruiter/jobs"
                    element={<RecruiterJobs />}
                />

                <Route
                    path="/recruiter/applicants"
                    element={<RecruiterApplicants />}
                />

                <Route
                    path="/recruiter/knowledge"
                    element={<RecruiterKnowledge />}
                />

            </Route>


            {/* =====================================================
          ADMIN ROUTES
         ===================================================== */}

            <Route
                element={
                    <ProtectedRoute allowedRole="ADMIN" />
                }
            >

                <Route
                    path="/admin/dashboard"
                    element={<AdminDashboard />}
                />

                <Route
                    path="/admin/users"
                    element={<AdminUsers />}
                />

                <Route
                    path="/admin/commissions"
                    element={<AdminCommissions />}
                />

                <Route
                    path="/admin/knowledge"
                    element={<AdminKnowledge />}
                />

            </Route>


            {/* =====================================================
          FALLBACK
         ===================================================== */}

            <Route
                path="/404"
                element={<NotFound />}
            />

            <Route
                path="*"
                element={
                    <Navigate
                        to="/404"
                        replace
                    />
                }
            />

        </Routes>
    )
}

export default App