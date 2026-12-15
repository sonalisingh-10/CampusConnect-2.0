import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './RecruiterRegister.css'

function RecruiterRegister() {
    const navigate = useNavigate()

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        companyName: '',
    })

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const handleChange = (e) => {
        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

        if (!form.name.trim()) {
            setError('Full name is required.')
            return
        }

        if (!form.email.trim()) {
            setError('Email is required.')
            return
        }

        if (!form.password) {
            setError('Password is required.')
            return
        }

        if (!form.phone.trim()) {
            setError('Phone number is required.')
            return
        }

        if (!form.companyName.trim()) {
            setError('Company name is required.')
            return
        }

        try {
            setLoading(true)

            await api.post('/api/recruiters/register', {
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
                phone: form.phone.trim(),
                companyName: form.companyName.trim(),
            })

            setSuccess(
                'Recruiter account created successfully.'
            )

            setForm({
                name: '',
                email: '',
                password: '',
                phone: '',
                companyName: '',
            })

            setTimeout(() => {
                navigate('/login')
            }, 1200)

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
        <div className="recruiter-register-page">

            <div className="recruiter-register-card">

                <div className="recruiter-register-header">

                    <button
                        className="recruiter-back-btn"
                        onClick={() => navigate('/register')}
                    >
                        ← Back
                    </button>

                    <div className="recruiter-register-icon">
                        💼
                    </div>

                    <p className="recruiter-register-label">
                        RECRUITER REGISTRATION
                    </p>

                    <h1>
                        Create Recruiter Account
                    </h1>

                    <p>
                        Join CampusConnect to post jobs and internships
                        and connect with students.
                    </p>

                </div>

                {error && (
                    <div className="recruiter-register-error">
                        ⚠️ {error}
                    </div>
                )}

                {success && (
                    <div className="recruiter-register-success">
                        ✅ {success}
                    </div>
                )}

                <form
                    className="recruiter-register-form"
                    onSubmit={handleSubmit}
                >

                    <div className="recruiter-form-group">

                        <label>
                            Full Name
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                        />

                    </div>

                    <div className="recruiter-form-group">

                        <label>
                            Company Name
                        </label>

                        <input
                            type="text"
                            name="companyName"
                            value={form.companyName}
                            onChange={handleChange}
                            placeholder="Enter company name"
                        />

                    </div>

                    <div className="recruiter-form-group">

                        <label>
                            Email
                        </label>

                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@company.com"
                        />

                    </div>

                    <div className="recruiter-form-group">

                        <label>
                            Phone
                        </label>

                        <input
                            type="tel"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            placeholder="Enter phone number"
                        />

                    </div>

                    <div className="recruiter-form-group full-width">

                        <label>
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Create a password"
                        />

                    </div>

                    <button
                        type="submit"
                        className="recruiter-register-submit"
                        disabled={loading}
                    >
                        {loading
                            ? 'Creating Account...'
                            : 'Create Recruiter Account'}
                    </button>

                </form>

                <div className="recruiter-login-link">
                    Already have an account?

                    <button
                        onClick={() => navigate('/login')}
                    >
                        Login
                    </button>
                </div>

            </div>

        </div>
    )
}

export default RecruiterRegister