import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import './StudentDashboard.css'

function StudentDashboard() {
    const navigate = useNavigate()

    const name = localStorage.getItem('name') || 'Student'
    const email = localStorage.getItem('email') || ''

    const [menuOpen, setMenuOpen] = useState(false)

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('role')
        localStorage.removeItem('userId')
        localStorage.removeItem('name')
        localStorage.removeItem('email')

        navigate('/login')
    }

    return (
        <div className="student-dashboard">

            {/* Navbar */}
            <header className="dashboard-navbar">

                <Link to="/" className="dashboard-brand">
                    <div className="logo-box">CC</div>
                    <span>CampusConnect</span>
                </Link>

                <div className="dashboard-user">

                    <div
                        className="user-avatar"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        {name.charAt(0).toUpperCase()}
                    </div>

                    {menuOpen && (
                        <div className="user-menu">

                            <div className="user-menu-info">
                                <strong>{name}</strong>
                                <span>{email}</span>
                            </div>

                            <Link
                                to="/student/profile"
                                onClick={() => setMenuOpen(false)}
                            >
                                My Profile
                            </Link>

                            <button onClick={handleLogout}>
                                Logout
                            </button>

                        </div>
                    )}

                </div>

            </header>

            {/* Main */}
            <main className="dashboard-main">

                <section className="welcome-section">

                    <div>
            <span className="dashboard-label">
              STUDENT DASHBOARD
            </span>

                        <h1>
                            Welcome, {name.split(' ')[0]} 👋
                        </h1>

                        <p>
                            Discover colleges, explore opportunities and build your
                            career with CampusConnect.
                        </p>
                    </div>

                    <Link
                        to="/student/profile"
                        className="complete-profile-btn"
                    >
                        Complete Profile →
                    </Link>

                </section>

                {/* Quick Actions */}
                <section className="dashboard-section">

                    <div className="dashboard-section-heading">
                        <div>
                            <span>QUICK ACCESS</span>
                            <h2>What would you like to do?</h2>
                        </div>
                    </div>

                    <div className="dashboard-grid">

                        <div className="dashboard-card">
                            <div className="dashboard-card-icon">🎓</div>
                            <h3>Explore Colleges</h3>
                            <p>
                                Discover colleges and learn about courses,
                                eligibility and admission opportunities.
                            </p>
                            <Link to="/colleges">
                                Explore →
                            </Link>
                        </div>

                        <div className="dashboard-card">
                            <div className="dashboard-card-icon">📚</div>
                            <h3>Explore Courses</h3>
                            <p>
                                Browse available courses and find programs
                                that match your interests.
                            </p>
                            <Link to="/student/courses">
                                Browse Courses →
                            </Link>
                        </div>

                        <div className="dashboard-card">
                            <div className="dashboard-card-icon">💼</div>
                            <h3>Jobs & Internships</h3>
                            <p>
                                Find career opportunities posted by recruiters
                                on CampusConnect.
                            </p>
                            <Link to="/student/jobs">
                                Find Opportunities →
                            </Link>
                        </div>

                        <div className="dashboard-card">
                            <div className="dashboard-card-icon">🤖</div>
                            <h3>AI Assistant</h3>
                            <p>
                                Ask questions and get personalized guidance
                                from the CampusConnect AI assistant.
                            </p>
                            <Link to="/ai-assistant">
                                Ask AI →
                            </Link>
                        </div>

                        {/* My Applications */}
                        <div className="dashboard-card">
                            <div className="dashboard-card-icon">📋</div>

                            <h3>My Applications</h3>

                            <p>
                                Track your admission, job and internship applications.
                            </p>

                            <Link
                                to="/student/applications"
                                className="dashboard-card-link"
                            >
                                View Applications →
                            </Link>
                        </div>

                    </div>

                </section>

                {/* Profile reminder */}
                <section className="profile-reminder">

                    <div className="profile-reminder-icon">
                        ✨
                    </div>

                    <div>
                        <h3>Complete your profile</h3>

                        <p>
                            Add your department, semester, education, interests
                            and bio to get a more personalized CampusConnect experience.
                        </p>
                    </div>

                    <Link to="/student/profile">
                        Complete Profile →
                    </Link>

                </section>

            </main>

        </div>
    )
}

export default StudentDashboard