import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import './Login.css'

function Login() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    })

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        })
    }

    /*
      Only allow internal frontend paths.

      Example allowed:
      /student/courses?apply=5
      /student/jobs?apply=10

      Example blocked:
      https://malicious-site.com
      //malicious-site.com
    */
    const getSafeRedirect = (value) => {
        if (!value) {
            return null
        }

        if (!value.startsWith('/')) {
            return null
        }

        if (value.startsWith('//')) {
            return null
        }

        return value
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')

        if (!formData.email || !formData.password) {
            setError('Please enter email and password.')
            return
        }

        try {
            setLoading(true)

            const response = await api.post(
                '/api/auth/login',
                formData
            )

            const data = response.data

            /*
              Save authentication information
            */
            localStorage.setItem('token', data.token)

            if (data.role) {
                localStorage.setItem('role', data.role)
            }

            if (data.userId !== undefined && data.userId !== null) {
                localStorage.setItem(
                    'userId',
                    String(data.userId)
                )
            }

            if (data.name) {
                localStorage.setItem('name', data.name)
            }

            if (data.email) {
                localStorage.setItem('email', data.email)
            }

            const role = data.role

            /*
              Recover the page/action the guest originally wanted.
            */
            const redirectParam = searchParams.get('redirect')
            const redirect = getSafeRedirect(redirectParam)

            /*
              A pending application route is only meaningful
              for a Student account.

              Example:
              /student/courses?apply=5
              /student/jobs?apply=10
            */
            if (redirect && role === 'STUDENT') {
                navigate(redirect, { replace: true })
                return
            }

            /*
              If someone somehow uses a student-only redirect
              with another role, don't send them there.
              Send them to their normal dashboard.
            */

            if (role === 'STUDENT') {
                navigate('/student/dashboard', {
                    replace: true,
                })
            } else if (role === 'COLLEGE') {
                navigate('/college/dashboard', {
                    replace: true,
                })
            } else if (role === 'RECRUITER') {
                navigate('/recruiter/dashboard', {
                    replace: true,
                })
            } else if (role === 'ADMIN') {
                navigate('/admin/dashboard', {
                    replace: true,
                })
            } else {
                navigate('/', {
                    replace: true,
                })
            }
        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Invalid email or password.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page">

            <div className="auth-card">

                <div className="auth-header">

                    <h1>Welcome Back</h1>

                    <p>
                        Login to your CampusConnect account
                    </p>

                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="auth-field">

                        <label>Email</label>

                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            autoComplete="email"
                            required
                        />

                    </div>

                    <div className="auth-field">

                        <label>Password</label>

                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                        />

                    </div>

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>

                </form>

                <div className="auth-footer">

                    <p>
                        Don't have an account?
                    </p>

                    <button
                        type="button"
                        className="auth-link-btn"
                        onClick={() => navigate('/register')}
                    >
                        Create Account
                    </button>

                </div>

                <button
                    type="button"
                    className="auth-home-btn"
                    onClick={() => navigate('/explore')}
                >
                    ← Continue Exploring
                </button>

            </div>

        </div>
    )
}

export default Login