import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import './Login.css'

function StudentRegister() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const redirect = searchParams.get('redirect')

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
    })

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        })
    }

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
        setSuccess('')

        if (
            !formData.name ||
            !formData.email ||
            !formData.password ||
            !formData.phone
        ) {
            setError('Please fill all required fields.')
            return
        }

        try {
            setLoading(true)

            await api.post(
                '/api/students/register',
                formData
            )

            setSuccess(
                'Registration successful! Redirecting to login...'
            )

            /*
              Preserve the original action.

              Example:
              Guest clicked Apply on course 5.

              redirect:
              /student/courses?apply=5

              After registration:
              /login?redirect=/student/courses?apply=5
            */
            const safeRedirect = getSafeRedirect(redirect)

            setTimeout(() => {
                if (safeRedirect) {
                    navigate(
                        `/login?redirect=${encodeURIComponent(
                            safeRedirect
                        )}`,
                        {
                            replace: true,
                        }
                    )
                } else {
                    navigate('/login', {
                        replace: true,
                    })
                }
            }, 800)
        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Registration failed. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page">

            <div className="auth-card">

                <div className="auth-header">

                    <h1>Create Student Account</h1>

                    <p>
                        Join CampusConnect as a student
                    </p>

                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="auth-success">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="auth-field">

                        <label>Full Name</label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                            autoComplete="name"
                            required
                        />

                    </div>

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
                            placeholder="Create a password"
                            autoComplete="new-password"
                            required
                        />

                    </div>

                    <div className="auth-field">

                        <label>Phone / WhatsApp</label>

                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="Enter phone number"
                            autoComplete="tel"
                            required
                        />

                    </div>

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading
                            ? 'Creating Account...'
                            : 'Create Account'}
                    </button>

                </form>

                <div className="auth-footer">

                    <p>
                        Already have an account?
                    </p>

                    <button
                        type="button"
                        className="auth-link-btn"
                        onClick={() => {
                            const safeRedirect =
                                getSafeRedirect(redirect)

                            if (safeRedirect) {
                                navigate(
                                    `/login?redirect=${encodeURIComponent(
                                        safeRedirect
                                    )}`
                                )
                            } else {
                                navigate('/login')
                            }
                        }}
                    >
                        Login
                    </button>

                </div>

                <button
                    type="button"
                    className="auth-home-btn"
                    onClick={() => navigate('/explore')}
                >
                    ← Back to Explore
                </button>

            </div>

        </div>
    )
}

export default StudentRegister