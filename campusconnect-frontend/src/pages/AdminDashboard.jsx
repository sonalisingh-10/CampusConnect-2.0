
import { useNavigate } from 'react-router-dom'
import './AdminDashboard.css'

function AdminDashboard() {
    const navigate = useNavigate()

    const adminName =
        localStorage.getItem('name') || 'Administrator'

    const email =
        localStorage.getItem('email') || ''

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('role')
        localStorage.removeItem('userId')
        localStorage.removeItem('name')
        localStorage.removeItem('email')

        navigate('/login')
    }

    const moduleCardStyle = {
        cursor: 'pointer'
    }

    return (
        <div className="admin-dashboard-page">

            {/* NAVBAR */}
            <header className="admin-navbar">

                <div
                    className="admin-brand"
                    onClick={() => navigate('/admin/dashboard')}
                    style={{ cursor: 'pointer' }}
                >
                    <div className="admin-brand-icon">
                        CC
                    </div>

                    <div>
                        <h2>CampusConnect</h2>
                        <span>Admin Portal</span>
                    </div>
                </div>

                <div className="admin-nav-right">

                    <div className="admin-user-info">
                        <strong>{adminName}</strong>
                        <span>{email}</span>
                    </div>

                    <button
                        className="admin-logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </div>

            </header>


            {/* MAIN */}
            <main className="admin-main">

                {/* WELCOME */}
                <section className="admin-welcome">

                    <div>

                        <p className="admin-label">
                            ADMINISTRATOR DASHBOARD
                        </p>

                        <h1>
                            Welcome, {adminName} 👋
                        </h1>

                        <p>
                            Manage CampusConnect users,
                            recruitment activities, commissions
                            and AI knowledge resources.
                        </p>

                    </div>

                </section>


                {/* PLATFORM MANAGEMENT */}
                <section className="admin-section">

                    <div className="admin-section-heading">

                        <h2>
                            Platform Management
                        </h2>

                        <p>
                            Access the main administrative modules.
                        </p>

                    </div>


                    <div className="admin-grid">

                        {/* USER MANAGEMENT */}
                        <div
                            className="admin-action-card"
                            onClick={() => navigate('/admin/users')}
                            style={moduleCardStyle}
                        >

                            <div className="admin-action-icon users-icon">
                                👥
                            </div>

                            <div className="admin-action-content">

                                <h3>
                                    User Management
                                </h3>

                                <p>
                                    Manage platform users including
                                    students, colleges and recruiters.
                                </p>

                                <span>
                                    Manage Users →
                                </span>

                            </div>

                        </div>


                        {/* COMMISSIONS */}
                        <div
                            className="admin-action-card"
                            onClick={() => navigate('/admin/commissions')}
                            style={moduleCardStyle}
                        >

                            <div className="admin-action-icon commission-icon">
                                💰
                            </div>

                            <div className="admin-action-content">

                                <h3>
                                    Commissions
                                </h3>

                                <p>
                                    View commission records generated
                                    from successful admission activities.
                                </p>

                                <span>
                                    View Commissions →
                                </span>

                            </div>

                        </div>


                        {/* AI KNOWLEDGE CENTER */}
                        <div
                            className="admin-action-card"
                            onClick={() => navigate('/admin/knowledge')}
                            style={moduleCardStyle}
                        >

                            <div className="admin-action-icon knowledge-icon">
                                🧠
                            </div>

                            <div className="admin-action-content">

                                <h3>
                                    AI Knowledge Center
                                </h3>

                                <p>
                                    Manage platform-level knowledge
                                    and AI/RAG resources.
                                </p>

                                <span>
                                    Manage Knowledge →
                                </span>

                            </div>

                        </div>


                        {/* RECRUITMENT OVERVIEW */}
                        <div
                            className="admin-action-card"
                            onClick={() =>
                                navigate('/admin/users?role=RECRUITER')
                            }
                            style={moduleCardStyle}
                        >

                            <div className="admin-action-icon recruitment-icon">
                                💼
                            </div>

                            <div className="admin-action-content">

                                <h3>
                                    Recruitment Overview
                                </h3>

                                <p>
                                    View recruiter accounts and
                                    recruitment platform users.
                                </p>

                                <span>
                                    View Recruiters →
                                </span>

                            </div>

                        </div>

                    </div>

                </section>


                {/* CAMPUSCONNECT MODULES */}
                <section className="admin-section">

                    <div className="admin-section-heading">

                        <h2>
                            CampusConnect Modules
                        </h2>

                        <p>
                            Current platform areas.
                        </p>

                    </div>


                    <div className="admin-module-grid">

                        {/* STUDENTS */}
                        <div
                            className="admin-module-card"
                            onClick={() =>
                                navigate('/admin/users?role=STUDENT')
                            }
                            style={moduleCardStyle}
                        >

                            <div className="module-symbol">
                                🎓
                            </div>

                            <div>
                                <strong>
                                    Students
                                </strong>

                                <span>
                                    Profiles, courses, admissions
                                    and applications
                                </span>
                            </div>

                        </div>


                        {/* COLLEGES */}
                        <div
                            className="admin-module-card"
                            onClick={() =>
                                navigate('/admin/users?role=COLLEGE')
                            }
                            style={moduleCardStyle}
                        >

                            <div className="module-symbol">
                                🏫
                            </div>

                            <div>
                                <strong>
                                    Colleges
                                </strong>

                                <span>
                                    Courses, admissions and
                                    institutional knowledge
                                </span>
                            </div>

                        </div>


                        {/* RECRUITERS */}
                        <div
                            className="admin-module-card"
                            onClick={() =>
                                navigate('/admin/users?role=RECRUITER')
                            }
                            style={moduleCardStyle}
                        >

                            <div className="module-symbol">
                                💼
                            </div>

                            <div>
                                <strong>
                                    Recruiters
                                </strong>

                                <span>
                                    Jobs, internships and applicants
                                </span>
                            </div>

                        </div>


                        {/* AI / RAG */}
                        <div
                            className="admin-module-card"
                            onClick={() =>
                                navigate('/admin/knowledge')
                            }
                            style={moduleCardStyle}
                        >

                            <div className="module-symbol">
                                🤖
                            </div>

                            <div>
                                <strong>
                                    AI / RAG
                                </strong>

                                <span>
                                    Knowledge retrieval and
                                    AI assistant
                                </span>
                            </div>

                        </div>

                    </div>

                </section>


                {/* ADMINISTRATOR INFORMATION */}
                <section className="admin-info-section">

                    <div className="admin-info-card">

                        <div className="admin-info-icon">
                            🛡️
                        </div>

                        <div>

                            <h3>
                                Administrator Access
                            </h3>

                            <p>
                                Administrative modules are protected
                                by the ADMIN role and should only be
                                accessible to authorized administrators.
                            </p>

                        </div>

                    </div>

                </section>

            </main>

        </div>
    )
}

export default AdminDashboard
