import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import './StudentProfile.css'

function StudentProfile() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        department: '',
        semester: '',
        education: '',
        interests: '',
        bio: '',
    })

    const [student, setStudent] = useState(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        loadProfile()
    }, [])

    const loadProfile = async () => {
        try {
            setLoading(true)

            const response = await api.get('/api/students/profile')

            const data = response.data

            setStudent(data)

            setFormData({
                department: data.department || '',
                semester: data.semester || '',
                education: data.education || '',
                interests: data.interests || '',
                bio: data.bio || '',
            })

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load your profile.'
            )
        } finally {
            setLoading(false)
        }
    }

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
            setSaving(true)

            const requestData = {
                department: formData.department,
                semester: formData.semester
                    ? Number(formData.semester)
                    : null,
                education: formData.education,
                interests: formData.interests,
                bio: formData.bio,
            }

            const response = await api.put(
                '/api/students/profile',
                requestData
            )

            const data = response.data

            setStudent(data)

            setFormData({
                department: data.department || '',
                semester: data.semester || '',
                education: data.education || '',
                interests: data.interests || '',
                bio: data.bio || '',
            })

            setSuccess('Profile updated successfully.')

        } catch (err) {
            const data = err.response?.data

            if (data?.message) {
                setError(data.message)
            } else {
                setError('Unable to update your profile.')
            }

        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="profile-loading">
                Loading your profile...
            </div>
        )
    }

    return (
        <div className="student-profile-page">

            {/* Header */}
            <header className="profile-header">

                <Link to="/student/dashboard" className="profile-brand">
                    <div className="logo-box">CC</div>
                    <span>CampusConnect</span>
                </Link>

                <Link
                    to="/student/dashboard"
                    className="profile-back"
                >
                    ← Dashboard
                </Link>

            </header>

            {/* Main */}
            <main className="student-profile-main">

                <div className="profile-heading">

          <span>
            STUDENT PROFILE
          </span>

                    <h1>
                        Complete your profile
                    </h1>

                    <p>
                        Add your academic and personal information to make your
                        CampusConnect experience more personalized.
                    </p>

                </div>

                <form
                    className="student-profile-card"
                    onSubmit={handleSubmit}
                >

                    {/* Account Information */}
                    <section className="profile-section">

                        <h2>Account Information</h2>

                        <div className="profile-grid">

                            <div className="profile-field">
                                <label>Full Name</label>
                                <input
                                    value={student?.name || ''}
                                    disabled
                                />
                            </div>

                            <div className="profile-field">
                                <label>Email</label>
                                <input
                                    value={student?.email || ''}
                                    disabled
                                />
                            </div>

                            <div className="profile-field">
                                <label>Phone / WhatsApp Number</label>
                                <input
                                    value={student?.phone || ''}
                                    disabled
                                />
                            </div>

                        </div>

                    </section>

                    {/* Academic Information */}
                    <section className="profile-section">

                        <h2>Academic Information</h2>

                        <div className="profile-grid">

                            <div className="profile-field">
                                <label htmlFor="department">
                                    Department
                                </label>

                                <input
                                    id="department"
                                    name="department"
                                    type="text"
                                    placeholder="e.g. Electronics & Communication"
                                    value={formData.department}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="semester">
                                    Current Semester
                                </label>

                                <select
                                    id="semester"
                                    name="semester"
                                    value={formData.semester}
                                    onChange={handleChange}
                                >
                                    <option value="">
                                        Select semester
                                    </option>

                                    <option value="1">1st Semester</option>
                                    <option value="2">2nd Semester</option>
                                    <option value="3">3rd Semester</option>
                                    <option value="4">4th Semester</option>
                                    <option value="5">5th Semester</option>
                                    <option value="6">6th Semester</option>
                                    <option value="7">7th Semester</option>
                                    <option value="8">8th Semester</option>
                                </select>
                            </div>

                            <div className="profile-field full-width">
                                <label htmlFor="education">
                                    Education
                                </label>

                                <input
                                    id="education"
                                    name="education"
                                    type="text"
                                    placeholder="e.g. B.Tech in Electronics & Communication Engineering"
                                    value={formData.education}
                                    onChange={handleChange}
                                />
                            </div>

                        </div>

                    </section>

                    {/* About */}
                    <section className="profile-section">

                        <h2>About You</h2>

                        <div className="profile-field">
                            <label htmlFor="interests">
                                Interests
                            </label>

                            <input
                                id="interests"
                                name="interests"
                                type="text"
                                placeholder="e.g. Embedded Systems, IoT, Java"
                                value={formData.interests}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="profile-field bio-field">
                            <label htmlFor="bio">
                                Bio
                            </label>

                            <textarea
                                id="bio"
                                name="bio"
                                rows="6"
                                placeholder="Tell us about yourself..."
                                value={formData.bio}
                                onChange={handleChange}
                            />
                        </div>

                    </section>

                    {error && (
                        <div className="profile-message profile-error">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="profile-message profile-success">
                            {success}
                        </div>
                    )}

                    <div className="profile-actions">

                        <Link
                            to="/student/dashboard"
                            className="profile-cancel"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            className="profile-save"
                            disabled={saving}
                        >
                            {saving
                                ? 'Saving...'
                                : 'Save Profile →'}
                        </button>

                    </div>

                </form>

            </main>

        </div>
    )
}

export default StudentProfile