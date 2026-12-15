import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './AdminCommissions.css'

function AdminCommissions() {
    const navigate = useNavigate()

    const [commissions, setCommissions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')

    const logout = () => {
        localStorage.clear()
        navigate('/login')
    }

    const loadCommissions = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await api.get('/api/commissions')

            const data = Array.isArray(response.data)
                ? response.data
                : response.data?.commissions ||
                response.data?.content ||
                response.data?.data ||
                []

            setCommissions(data)
        } catch (err) {
            console.error('Failed to load commissions:', err)

            setCommissions([])
            setError(
                err.response?.data?.message ||
                'Commission records could not be loaded.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadCommissions()
    }, [])

    const getStudentName = (item) =>
        item.studentName ||
        item.student?.name ||
        item.admissionApplication?.studentName ||
        item.admissionApplication?.student?.name ||
        '-'

    const getCollegeName = (item) =>
        item.collegeName ||
        item.college?.name ||
        item.admissionApplication?.collegeName ||
        item.admissionApplication?.college?.name ||
        '-'

    const getCourseName = (item) =>
        item.courseName ||
        item.course?.courseName ||
        item.admissionApplication?.courseName ||
        item.admissionApplication?.course?.courseName ||
        '-'

    const getAmount = (item) =>
        item.amount ??
        item.applicationAmount ??
        item.fees ??
        item.courseFees ??
        item.admissionApplication?.fees ??
        item.admissionApplication?.course?.fees ??
        0

    const getCommissionAmount = (item) =>
        item.commissionAmount ??
        item.commission ??
        item.commissionValue ??
        0

    const getDate = (item) =>
        item.createdAt ||
        item.date ||
        item.createdDate ||
        item.generatedAt ||
        item.admissionApplication?.acceptedAt ||
        null

    const formatAmount = (value) => {
        const number = Number(value)

        if (Number.isNaN(number)) {
            return value || '₹0'
        }

        return `₹${number.toLocaleString('en-IN')}`
    }

    const formatDate = (value) => {
        if (!value) return '-'

        const date = new Date(value)

        if (Number.isNaN(date.getTime())) {
            return value
        }

        return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })
    }

    const filteredCommissions = useMemo(() => {
        return commissions.filter((item) => {
            const searchableText = [
                item.id,
                getStudentName(item),
                getCollegeName(item),
                getCourseName(item),
            ]
                .join(' ')
                .toLowerCase()

            return searchableText.includes(search.toLowerCase())
        })
    }, [commissions, search])

    const totalCommission = commissions.reduce((sum, item) => {
        const value = Number(getCommissionAmount(item))
        return sum + (Number.isNaN(value) ? 0 : value)
    }, 0)

    const totalTransactionAmount = commissions.reduce((sum, item) => {
        const value = Number(getAmount(item))
        return sum + (Number.isNaN(value) ? 0 : value)
    }, 0)

    return (
        <div className="admin-commissions-page">
            <nav className="admin-commissions-navbar">
                <div className="admin-commissions-brand">
                    <span className="admin-commissions-logo">CC</span>

                    <div>
                        <h2>CampusConnect</h2>
                        <p>Commission Management</p>
                    </div>
                </div>

                <div className="admin-commissions-nav-actions">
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

            <main className="admin-commissions-container">
                <div className="page-heading">
                    <div>
                        <h1>Commissions</h1>
                        <p>
                            Monitor commissions generated from accepted admission
                            applications.
                        </p>
                    </div>

                    <button
                        className="refresh-btn"
                        onClick={loadCommissions}
                        disabled={loading}
                    >
                        {loading ? 'Loading...' : '↻ Refresh'}
                    </button>
                </div>

                {error && <div className="error-message">{error}</div>}

                <section className="commission-summary">
                    <div className="summary-card">
                        <span>Total Records</span>
                        <strong>{commissions.length}</strong>
                        <small>Commission entries</small>
                    </div>

                    <div className="summary-card">
                        <span>Total Transaction Value</span>
                        <strong>{formatAmount(totalTransactionAmount)}</strong>
                        <small>Across available records</small>
                    </div>

                    <div className="summary-card">
                        <span>Total Commission</span>
                        <strong>{formatAmount(totalCommission)}</strong>
                        <small>Generated commission</small>
                    </div>
                </section>

                <section className="commission-card">
                    <div className="section-header">
                        <div>
                            <h2>Commission Records</h2>
                            <p>
                                Details of commissions available in the system.
                            </p>
                        </div>

                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search student, college or course..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {loading ? (
                        <div className="empty-state">
                            <p>Loading commission records...</p>
                        </div>
                    ) : filteredCommissions.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">₹</div>

                            <h3>No commission records found</h3>

                            <p>
                                There are currently no commission records available
                                for the selected search.
                            </p>
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <table className="commissions-table">
                                <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Student</th>
                                    <th>College</th>
                                    <th>Course</th>
                                    <th>Transaction</th>
                                    <th>Commission</th>
                                    <th>Date</th>
                                </tr>
                                </thead>

                                <tbody>
                                {filteredCommissions.map((item, index) => {
                                    const commissionAmount =
                                        getCommissionAmount(item)

                                    return (
                                        <tr key={item.id ?? index}>
                                            <td>{item.id ?? '-'}</td>

                                            <td>
                                                <div className="primary-text">
                                                    {getStudentName(item)}
                                                </div>
                                            </td>

                                            <td>
                                                <div className="primary-text">
                                                    {getCollegeName(item)}
                                                </div>
                                            </td>

                                            <td>
                                                {getCourseName(item)}
                                            </td>

                                            <td>
                                                {formatAmount(getAmount(item))}
                                            </td>

                                            <td>
                          <span className="commission-badge">
                            {formatAmount(commissionAmount)}
                          </span>
                                            </td>

                                            <td>
                                                {formatDate(getDate(item))}
                                            </td>
                                        </tr>
                                    )
                                })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <div className="commission-note">
                    <strong>Commission Rule</strong>
                    <p>
                        The current backend logic creates a commission of 5% when
                        an admission application is accepted, provided a commission
                        for that application does not already exist.
                    </p>
                </div>
            </main>
        </div>
    )
}

export default AdminCommissions