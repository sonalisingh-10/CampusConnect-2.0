import { useNavigate } from 'react-router-dom'
import './RecruiterDashboard.css'

function RecruiterDashboard() {
    const navigate = useNavigate()

    const recruiterName =
        localStorage.getItem('name') || 'Recruiter'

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

    return (
        <div className="recruiter-dashboard">

            {/* NAVBAR */}
            <nav className="recruiter-navbar">

                <div
                    className="recruiter-brand"
                    onClick={() => navigate('/recruiter/dashboard')}
                >
                    <div className="recruiter-brand-icon">
                        CC
                    </div>

                    <div>
                        <h2>CampusConnect</h2>
                        <span>Recruiter Portal</span>
                    </div>
                </div>

                <div className="recruiter-nav-right">

                    <div className="recruiter-user-info">
                        <strong>{recruiterName}</strong>
                        <span>{email}</span>
                    </div>

                    <button
                        className="recruiter-logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </div>

            </nav>

            {/* MAIN CONTENT */}
            <main className="recruiter-main">

                <section className="recruiter-welcome">

                    <div>
                        <p className="recruiter-small-label">
                            RECRUITER DASHBOARD
                        </p>

                        <h1>
                            Welcome, {recruiterName} 👋
                        </h1>

                        <p>
                            Manage your job postings and connect with
                            talented students through CampusConnect.
                        </p>
                    </div>

                    <button
                        className="primary-job-btn"
                        onClick={() => navigate('/recruiter/jobs/new')}
                    >
                        + Post New Job
                    </button>

                </section>

                {/* QUICK ACTIONS */}
                <section className="recruiter-section">

                    <div className="section-heading">
                        <h2>Recruitment Management</h2>
                        <p>
                            Manage your opportunities and applicants
                        </p>
                    </div>

                    <div className="recruiter-action-grid">

                        {/* POST JOB */}
                        <div
                            className="recruiter-action-card"
                            onClick={() =>
                                navigate('/recruiter/jobs/new')
                            }
                        >

                            <div className="action-icon post-job-icon">
                                📢
                            </div>

                            <div className="action-content">
                                <h3>Post Job / Internship</h3>

                                <p>
                                    Create a new job or internship opening
                                    and provide eligibility and skill requirements.
                                </p>

                                <span className="action-link">
                  Create Posting →
                </span>
                            </div>

                        </div>

                        {/* MANAGE JOBS */}
                        <div
                            className="recruiter-action-card"
                            onClick={() =>
                                navigate('/recruiter/jobs')
                            }
                        >

                            <div className="action-icon manage-job-icon">
                                💼
                            </div>

                            <div className="action-content">
                                <h3>Manage Jobs</h3>

                                <p>
                                    View your active job and internship
                                    postings and manage them.
                                </p>

                                <span className="action-link">
                  View Postings →
                </span>
                            </div>

                        </div>

                        {/* APPLICANTS */}
                        <div
                            className="recruiter-action-card"
                            onClick={() =>
                                navigate('/recruiter/applicants')
                            }
                        >

                            <div className="action-icon applicants-icon">
                                👥
                            </div>

                            <div className="action-content">
                                <h3>Applicants</h3>

                                <p>
                                    View students who applied to your
                                    jobs and manage their application status.
                                </p>

                                <span className="action-link">
                  View Applicants →
                </span>
                            </div>

                            <div
                                className="recruiter-action-card"
                                onClick={() =>
                                    navigate('/recruiter/knowledge')
                                }
                            >
                                <div className="action-icon" style={{
                                    background: '#f5f3ff'
                                }}>
                                    🧠
                                </div>

                                <div className="action-content">
                                    <h3>AI Knowledge Center</h3>

                                    <p>
                                        Add company and recruitment documents
                                        to the AI knowledge base.
                                    </p>

                                    <span className="action-link">
      Manage Knowledge →
    </span>
                                </div>
                            </div>

                        </div>

                    </div>

                </section>

                {/* PLATFORM FLOW */}
                <section className="recruiter-info-section">

                    <div className="recruiter-info-card">

                        <div className="info-icon">
                            🚀
                        </div>

                        <div>
                            <h3>
                                How recruitment works
                            </h3>

                            <p>
                                Create a job posting → receive student
                                applications → review candidates →
                                update application status.
                            </p>
                        </div>

                    </div>

                </section>

            </main>

        </div>
    )
}

export default RecruiterDashboard