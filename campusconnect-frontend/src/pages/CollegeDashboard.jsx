import { useNavigate } from 'react-router-dom'
import './CollegeDashboard.css'

function CollegeDashboard() {
    const navigate = useNavigate()

    const name = localStorage.getItem('name') || 'College'

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('role')
        localStorage.removeItem('userId')
        localStorage.removeItem('name')
        localStorage.removeItem('email')

        navigate('/login')
    }

    return (
        <div className="college-dashboard-page">

            <nav className="college-navbar">
                <div className="college-brand">
                    <h2>CampusConnect</h2>
                    <span>College Portal</span>
                </div>

                <div className="college-nav-right">
          <span className="college-user">
            Welcome, {name}
          </span>

                    <button
                        className="college-logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </nav>

            <main className="college-dashboard-content">

                <section className="college-welcome-section">
                    <div>
                        <p className="college-small-title">COLLEGE DASHBOARD</p>

                        <h1>
                            Welcome back, {name} 👋
                        </h1>

                        <p>
                            Manage your courses and admission applications
                            from one place.
                        </p>
                    </div>
                </section>

                <section className="college-quick-section">

                    <h2>Quick Actions</h2>

                    <div className="college-card-grid">

                        <div
                            className="college-action-card"
                            onClick={() => navigate('/college/courses')}
                        >
                            <div className="college-card-icon">📚</div>

                            <h3>Manage Courses</h3>

                            <p>
                                Add new courses and manage the courses
                                offered by your college.
                            </p>

                            <button>Open Courses →</button>
                        </div>

                        <div
                            className="college-action-card"
                            onClick={() => navigate('/college/applications')}
                        >
                            <div className="college-card-icon">📝</div>

                            <h3>Admission Applications</h3>

                            <p>
                                View student applications and update
                                their admission status.
                            </p>

                            <button>View Applications →</button>
                        </div>

                        <div
                            className="college-action-card"
                            onClick={() => navigate('/college/knowledge')}
                        >
                            <div className="college-card-icon">🧠</div>

                            <h3>Knowledge Center</h3>

                            <p>
                                Manage college information used by the
                                CampusConnect AI assistant.
                            </p>

                            <button>Manage Knowledge →</button>
                        </div>

                    </div>

                </section>

                <section className="college-info-section">

                    <div className="college-info-card">
                        <h3>What you can manage</h3>

                        <div className="college-info-items">

                            <div>
                                <span>📖</span>
                                <p>Course information</p>
                            </div>

                            <div>
                                <span>👨‍🎓</span>
                                <p>Student admission applications</p>
                            </div>

                            <div>
                                <span>🤖</span>
                                <p>AI knowledge documents</p>
                            </div>

                        </div>
                    </div>

                </section>

            </main>
        </div>
    )
}

export default CollegeDashboard