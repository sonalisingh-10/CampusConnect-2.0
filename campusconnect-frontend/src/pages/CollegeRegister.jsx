import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import './CollegeRegister.css'

function CollegeRegister() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        collegeName: '',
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

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

        try {
            setLoading(true)

            await api.post('/api/colleges/register', formData)

            setSuccess(
                'College registration successful! Redirecting to login...'
            )

            setTimeout(() => {
                navigate('/login')
            }, 1200)
        } catch (err) {
            console.error(err)

            setError(
                err.response?.data?.message ||
                'Unable to complete college registration.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="college-register-page">
            <div className="college-register-card">

                <div className="college-register-header">
                    <div className="college-register-icon">
                        🏫
                    </div>

                    <p className="college-register-label">
                        CAMPUSCONNECT
                    </p>

                    <h1>College Registration</h1>

                    <p>
                        Create an account to manage courses and admission applications.
                    </p>
                </div>

                {error && (
                    <div className="college-register-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="college-register-success">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>College Name</label>

                        <input
                            type="text"
                            name="collegeName"
                            value={formData.collegeName}
                            onChange={handleChange}
                            placeholder="Enter college name"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Contact Person Name</label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter authorized person's name"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Email</label>

                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="college@example.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Phone</label>

                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="Enter contact number"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>

                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Create a password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="college-register-btn"
                        disabled={loading}
                    >
                        {loading
                            ? 'Creating Account...'
                            : 'Create College Account'}
                    </button>

                </form>

                <div className="college-register-footer">
                    Already have an account?{' '}
                    <Link to="/login">
                        Login
                    </Link>
                </div>

            </div>
        </div>
    )
}

export default CollegeRegister