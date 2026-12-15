import { useNavigate } from 'react-router-dom'
import './Home.css'

function Home() {
    const navigate = useNavigate()

    return (
        <div className="home-page">

            {/* NAVBAR */}
            <nav className="home-navbar">
                <div className="home-logo-area">
                    <div className="home-logo">CC</div>

                    <div>
                        <h2>CampusConnect</h2>
                        <span>Academic • Career • AI</span>
                    </div>
                </div>

                <div className="home-nav-links">
                    <a href="#features">Features</a>
                    <a href="#how-it-works">How It Works</a>
                    <a href="#ai">AI Assistant</a>
                    <a href="/explore">Explore</a>
                </div>

                <div className="home-nav-buttons">
                    <button
                        className="home-login-btn"
                        onClick={() => navigate('/login')}
                    >
                        Login
                    </button>
                    <button
                        className="primary-hero-btn"
                        onClick={() => navigate('/explore')}
                    >
                        Explore Now →
                    </button>

                    <button
                        className="home-register-btn"
                        onClick={() => navigate('/register')}
                    >
                        Get Started
                    </button>
                </div>
            </nav>

            {/* HERO */}
            <section className="hero-section">
                <div className="hero-content">
                    <div className="hero-badge">
                        ✦ One Platform for Students, Colleges & Recruiters
                    </div>

                    <h1>
                        Connect Your
                        <span> Academic & Career </span>
                        Journey
                    </h1>

                    <p>
                        CampusConnect brings colleges, courses, admissions,
                        jobs, internships and AI-powered assistance together
                        in one unified platform.
                    </p>

                    <div className="hero-buttons">
                        <button
                            className="primary-hero-btn"
                            onClick={() => navigate('/register')}
                        >
                            Get Started →
                        </button>

                        <button
                            className="secondary-hero-btn"
                            onClick={() => navigate('/login')}
                        >
                            Sign In
                        </button>
                    </div>

                    <div className="hero-trust">
                        <span>✓ Academic Discovery</span>
                        <span>✓ Admissions</span>
                        <span>✓ Recruitment</span>
                        <span>✓ AI Assistance</span>
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="dashboard-window">
                        <div className="window-top">
                            <div className="window-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>

                            <span className="window-title">
                CampusConnect Dashboard
              </span>
                        </div>

                        <div className="mock-dashboard">
                            <div className="mock-sidebar">
                                <div className="mock-sidebar-logo">CC</div>
                                <div className="mock-line active"></div>
                                <div className="mock-line"></div>
                                <div className="mock-line"></div>
                                <div className="mock-line"></div>
                            </div>

                            <div className="mock-main">
                                <div className="mock-heading"></div>

                                <div className="mock-stats">
                                    <div className="mock-stat">
                                        <span></span>
                                        <strong></strong>
                                    </div>

                                    <div className="mock-stat">
                                        <span></span>
                                        <strong></strong>
                                    </div>

                                    <div className="mock-stat">
                                        <span></span>
                                        <strong></strong>
                                    </div>
                                </div>

                                <div className="mock-content-card">
                                    <div className="mock-card-title"></div>
                                    <div className="mock-card-line"></div>
                                    <div className="mock-card-line short"></div>
                                    <div className="mock-card-button"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="floating-card floating-ai">
                        <span>✦</span>
                        <div>
                            <strong>AI Assistant</strong>
                            <small>Ask anything</small>
                        </div>
                    </div>

                    <div className="floating-card floating-job">
                        <span>💼</span>
                        <div>
                            <strong>New Opportunity</strong>
                            <small>Job / Internship</small>
                        </div>
                    </div>
                </div>
            </section>

            {/* ROLE CARDS */}
            <section className="role-section">
                <div className="section-heading">
                    <span className="section-label">BUILT FOR EVERYONE</span>

                    <h2>
                        One ecosystem, three connected experiences
                    </h2>

                    <p>
                        CampusConnect connects the key participants of the
                        academic and recruitment ecosystem.
                    </p>
                </div>

                <div className="role-grid">

                    <div className="role-card">
                        <div className="role-icon student-icon">
                            🎓
                        </div>

                        <h3>For Students</h3>

                        <p>
                            Explore colleges and courses, apply for admissions,
                            discover jobs and internships, track applications
                            and interact with the AI assistant.
                        </p>

                        <button
                            onClick={() => navigate('/register/student')}
                        >
                            Join as Student →
                        </button>
                    </div>

                    <div className="role-card">
                        <div className="role-icon college-icon">
                            🏫
                        </div>

                        <h3>For Colleges</h3>

                        <p>
                            Manage courses, receive admission applications and
                            maintain institution knowledge for the AI-powered
                            platform.
                        </p>

                        <button
                            onClick={() => navigate('/register/college')}
                        >
                            Join as College →
                        </button>
                    </div>

                    <div className="role-card">
                        <div className="role-icon recruiter-icon">
                            💼
                        </div>

                        <h3>For Recruiters</h3>

                        <p>
                            Publish jobs and internships, manage applicants,
                            shortlist candidates and provide recruitment-related
                            knowledge to the platform.
                        </p>

                        <button
                            onClick={() => navigate('/register/recruiter')}
                        >
                            Join as Recruiter →
                        </button>
                    </div>

                </div>
            </section>

            {/* FEATURES */}
            <section
                className="features-section"
                id="features"
            >
                <div className="section-heading">
                    <span className="section-label">PLATFORM FEATURES</span>

                    <h2>
                        Everything connected in one place
                    </h2>

                    <p>
                        CampusConnect combines academic discovery,
                        admissions, recruitment and AI assistance.
                    </p>
                </div>

                <div className="features-grid">

                    <div className="feature-card">
                        <div className="feature-number">01</div>
                        <div className="feature-icon">🎓</div>

                        <h3>College & Course Discovery</h3>

                        <p>
                            Browse available colleges and courses and
                            explore eligibility, fees and related information.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-number">02</div>
                        <div className="feature-icon">📝</div>

                        <h3>Online Admissions</h3>

                        <p>
                            Students can apply for courses and track admission
                            application status from one place.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-number">03</div>
                        <div className="feature-icon">💼</div>

                        <h3>Jobs & Internships</h3>

                        <p>
                            Recruiters can publish opportunities while students
                            can discover and apply for relevant positions.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-number">04</div>
                        <div className="feature-icon">📊</div>

                        <h3>Application Tracking</h3>

                        <p>
                            Keep admission and recruitment applications
                            organized with clear application status updates.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-number">05</div>
                        <div className="feature-icon">🔐</div>

                        <h3>Role-Based Access</h3>

                        <p>
                            Students, colleges, recruiters and admins each get
                            dedicated functionality based on their role.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-number">06</div>
                        <div className="feature-icon">🤖</div>

                        <h3>AI Knowledge Assistant</h3>

                        <p>
                            Ask questions and receive AI-assisted responses
                            using the platform's available knowledge base.
                        </p>
                    </div>

                </div>
            </section>

            {/* AI SECTION */}
            <section
                className="ai-highlight-section"
                id="ai"
            >
                <div className="ai-highlight-card">

                    <div className="ai-highlight-content">
            <span className="section-label">
              AI + RAG
            </span>

                        <h2>
                            A smarter way to interact with
                            CampusConnect
                        </h2>

                        <p>
                            The AI Assistant is designed to use the knowledge
                            available in CampusConnect to answer questions around
                            academics, admissions, jobs and internships.
                        </p>

                        <div className="ai-points">
                            <div>
                                <span>✓</span>
                                Knowledge-based answers
                            </div>

                            <div>
                                <span>✓</span>
                                Document and source-aware responses
                            </div>

                            <div>
                                <span>✓</span>
                                Academic and recruitment context
                            </div>
                        </div>

                        <button
                            onClick={() => navigate('/login')}
                            className="ai-btn"
                        >
                            Explore AI Assistant →
                        </button>
                    </div>

                    <div className="ai-visual">
                        <div className="ai-orb">
                            <span>✦</span>
                        </div>

                        <div className="ai-mini-card top">
                            <span>📚</span>
                            <div>
                                <strong>Knowledge Base</strong>
                                <small>Documents & Data</small>
                            </div>
                        </div>

                        <div className="ai-mini-card bottom">
                            <span>💬</span>
                            <div>
                                <strong>AI Response</strong>
                                <small>Context-aware answer</small>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            {/* HOW IT WORKS */}
            <section
                className="how-section"
                id="how-it-works"
            >
                <div className="section-heading">
          <span className="section-label">
            HOW IT WORKS
          </span>

                    <h2>
                        From discovery to opportunity
                    </h2>

                    <p>
                        A simple connected journey for the CampusConnect
                        ecosystem.
                    </p>
                </div>

                <div className="steps-container">

                    <div className="step">
                        <div className="step-number">1</div>

                        <div>
                            <h3>Register</h3>
                            <p>
                                Create an account according to your role.
                            </p>
                        </div>
                    </div>

                    <div className="step-line"></div>

                    <div className="step">
                        <div className="step-number">2</div>

                        <div>
                            <h3>Explore</h3>
                            <p>
                                Discover courses, colleges, jobs or internships.
                            </p>
                        </div>
                    </div>

                    <div className="step-line"></div>

                    <div className="step">
                        <div className="step-number">3</div>

                        <div>
                            <h3>Apply</h3>
                            <p>
                                Submit applications directly through the platform.
                            </p>
                        </div>
                    </div>

                    <div className="step-line"></div>

                    <div className="step">
                        <div className="step-number">4</div>

                        <div>
                            <h3>Connect</h3>
                            <p>
                                Track applications and use AI assistance whenever
                                needed.
                            </p>
                        </div>
                    </div>

                </div>
            </section>

            {/* CTA */}
            <section className="cta-section">
                <div className="cta-card">
                    <div>
            <span className="section-label">
              GET STARTED
            </span>

                        <h2>
                            Your campus journey starts here.
                        </h2>

                        <p>
                            Connect academics, admissions, careers and AI in
                            one platform.
                        </p>
                    </div>

                    <div className="cta-buttons">
                        <button
                            onClick={() => navigate('/register')}
                            className="cta-primary"
                        >
                            Create Account
                        </button>

                        <button
                            onClick={() => navigate('/login')}
                            className="cta-secondary"
                        >
                            Login
                        </button>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="home-footer">
                <div className="footer-brand">
                    <div className="home-logo">CC</div>

                    <div>
                        <strong>CampusConnect</strong>
                        <span>
              Academic • Career • AI
            </span>
                    </div>
                </div>

                <p>
                    © 2026 CampusConnect. All rights reserved.
                </p>
            </footer>

        </div>
    )
}

export default Home