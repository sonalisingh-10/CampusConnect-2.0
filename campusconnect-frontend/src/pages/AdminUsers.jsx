import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import './AdminUsers.css'

function AdminUsers() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [roleFilter, setRoleFilter] = useState(() => {
        return searchParams.get('role')?.toUpperCase() || 'ALL'
    })

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'STUDENT',
    })

    const logout = () => {
        localStorage.clear()
        navigate('/login')
    }

    const loadUsers = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await api.get('/api/users')

            const data = Array.isArray(response.data)
                ? response.data
                : response.data?.users || response.data?.content || []

            setUsers(data)
        } catch (err) {
            console.error('Failed to load users:', err)

            setUsers([])
            setError(
                err.response?.data?.message ||
                'User list could not be loaded. Add-user functionality is still available.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadUsers()
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setMessage('')
        setError('')

        if (!form.name || !form.email || !form.password || !form.phone) {
            setError('Please fill all required fields.')
            return
        }

        setSaving(true)

        try {
            await api.post('/api/users', {
                name: form.name,
                email: form.email,
                password: form.password,
                phone: form.phone,
                role: form.role,
            })

            setMessage('User created successfully.')

            setForm({
                name: '',
                email: '',
                password: '',
                phone: '',
                role: 'STUDENT',
            })

            await loadUsers()
        } catch (err) {
            console.error('Create user error:', err)

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Failed to create user.'
            )
        } finally {
            setSaving(false)
        }
    }

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const name = String(user.name || '').toLowerCase()
            const email = String(user.email || '').toLowerCase()
            const phone = String(user.phone || '').toLowerCase()
            const role = String(user.role || '').toUpperCase()

            const text = `${name} ${email} ${phone}`

            const matchesSearch = text.includes(search.toLowerCase())
            const matchesRole =
                roleFilter === 'ALL' || role === roleFilter

            return matchesSearch && matchesRole
        })
    }, [users, search, roleFilter])

    return (
        <div className="admin-users-page">
            <nav className="admin-users-navbar">
                <div className="admin-users-brand">
                    <span className="admin-users-logo">CC</span>

                    <div>
                        <h2>CampusConnect</h2>
                        <p>Admin User Management</p>
                    </div>
                </div>

                <div className="admin-users-nav-actions">
                    <button
                        className="back-btn"
                        onClick={() => navigate('/admin/dashboard')}
                    >
                        ← Dashboard
                    </button>

                    <button className="logout-btn" onClick={logout}>
                        Logout
                    </button>
                </div>
            </nav>

            <main className="admin-users-container">
                <div className="page-heading">
                    <div>
                        <h1>User Management</h1>
                        <p>Create and view CampusConnect platform users.</p>
                    </div>

                    <div className="user-count-card">
                        <span>Total Users</span>
                        <strong>{users.length}</strong>
                    </div>
                </div>

                {message && <div className="success-message">{message}</div>}
                {error && <div className="error-message">{error}</div>}

                <section className="user-management-grid">
                    <div className="create-user-card">
                        <div className="section-header">
                            <h2>Create New User</h2>
                            <p>Add a platform user manually from the admin panel.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="user-form">
                            <div className="form-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter full name"
                                />
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="Enter email"
                                />
                            </div>

                            <div className="form-group">
                                <label>Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Enter password"
                                />
                            </div>

                            <div className="form-group">
                                <label>Phone / WhatsApp</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                />
                            </div>

                            <div className="form-group">
                                <label>Role</label>

                                <select
                                    name="role"
                                    value={form.role}
                                    onChange={handleChange}
                                >
                                    <option value="STUDENT">Student</option>
                                    <option value="COLLEGE">College</option>
                                    <option value="RECRUITER">Recruiter</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="create-user-btn"
                                disabled={saving}
                            >
                                {saving ? 'Creating...' : 'Create User'}
                            </button>
                        </form>
                    </div>

                    <div className="users-list-card">
                        <div className="section-header">
                            <h2>Registered Users</h2>
                            <p>View users currently available in the system.</p>
                        </div>

                        <div className="filters-row">
                            <input
                                type="text"
                                placeholder="Search by name, email or phone..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="search-input"
                            />

                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="role-filter"
                            >
                                <option value="ALL">All Roles</option>
                                <option value="STUDENT">Student</option>
                                <option value="COLLEGE">College</option>
                                <option value="RECRUITER">Recruiter</option>
                                <option value="ADMIN">Admin</option>
                            </select>
                        </div>

                        {loading ? (
                            <div className="empty-state">
                                <p>Loading users...</p>
                            </div>
                        ) : filteredUsers.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">👥</div>
                                <h3>No users found</h3>
                                <p>
                                    {users.length === 0
                                        ? 'No user records are available to display.'
                                        : 'Try changing the search or role filter.'}
                                </p>
                            </div>
                        ) : (
                            <div className="users-table-wrapper">
                                <table className="users-table">
                                    <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Role</th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id}>
                                            <td>{user.id ?? '-'}</td>
                                            <td>{user.name ?? '-'}</td>
                                            <td>{user.email ?? '-'}</td>
                                            <td>{user.phone ?? '-'}</td>
                                            <td>
                          <span
                              className={`role-badge role-${String(
                                  user.role || ''
                              ).toLowerCase()}`}
                          >
                            {user.role ?? '-'}
                          </span>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </div>
    )
}

export default AdminUsers