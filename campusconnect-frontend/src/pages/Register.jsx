import { Link, useNavigate } from 'react-router-dom'
import './Register.css'

function Register() {
    const navigate = useNavigate()

    return (
        <div className="register-page">

            <div className="register-header">
                <Link to="/" className="register-brand">
                    <div className="logo-box">CC</div>
                    <span>CampusConnect</span>
                </Link>

                <Link to="/login" className="login-link">
                    Already have an account? <strong>Sign in</strong>
                </Link>
            </div>

            <div className="register-content">

                <div className="register-intro">
          <span className="register-badge">
            GET STARTED
          </span>

                    <h1>
                        Create your
                        <br />
                        CampusConnect account.
                    </h1>

                    <p>
                        Choose how you want to use CampusConnect and create an account
                        tailored to your role.
                    </p>
                </div>

                <div className="role-grid">

                    {/* Student */}
                    <button
                        className="role-card"
                        onClick={() => navigate('/register/student')}
                    >
                        <div className="role-icon">🎓</div>

                        <h2>Student</h2>

                        <p>
                            Discover colleges, courses, jobs and internships,
                            apply for opportunities and get AI-powered guidance.
                        </p>

                        <span className="role-action">
              Register as Student →
            </span>
                    </button>

                    {/* College */}
                    <button
                        className="role-card"
                        onClick={() => navigate('/register/college')}
                    >
                        <div className="role-icon">🏫</div>

                        <h2>College</h2>

                        <p>
                            Publish courses, manage admission applications and
                            connect with prospective students.
                        </p>

                        <span className="role-action">
              Register as College →
            </span>
                    </button>

                    {/* Recruiter */}
                    <button
                        className="role-card"
                        onClick={() => navigate('/register/recruiter')}
                    >
                        <div className="role-icon">💼</div>

                        <h2>Recruiter</h2>

                        <p>
                            Create job opportunities, manage applicants and
                            discover suitable candidates.
                        </p>

                        <span className="role-action">
              Register as Recruiter →
            </span>
                    </button>

                </div>

                <Link to="/" className="back-home">
                    ← Back to CampusConnect
                </Link>

            </div>

        </div>
    )
}

export default Register