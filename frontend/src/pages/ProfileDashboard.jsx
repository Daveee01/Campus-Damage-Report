import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/api'

function ProfileDashboard() {
  const navigate = useNavigate()

  const user = useMemo(() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  }, [])

  const handleLogout = () => {
    authService.logout()
    navigate('/login')
  }

  if (!user) {
    return null
  }

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <div className="page-header text-center mb-8">
        <h1 className="page-title">Profile Dashboard</h1>
        <p className="page-subtitle">Manage your account and session</p>
      </div>

      <div className="card" style={{ maxWidth: '640px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="user-badge-icon" style={{ width: '56px', height: '56px', fontSize: '1.25rem' }}>
            {user.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{user.name}</h2>
            <p className="text-muted" style={{ fontSize: '0.875rem' }}>Signed in as {user.role}</p>
          </div>
        </div>

        <div className="report-detail-info">
          <div className="report-detail-item">
            <div className="report-detail-text">
              <h4>NIM</h4>
              <p className="font-mono">{user.nim}</p>
            </div>
          </div>

          <div className="report-detail-item">
            <div className="report-detail-text">
              <h4>Name</h4>
              <p>{user.name}</p>
            </div>
          </div>

          <div className="report-detail-item">
            <div className="report-detail-text">
              <h4>Role</h4>
              <p style={{ textTransform: 'capitalize' }}>{user.role}</p>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-danger" onClick={handleLogout}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1" />
            </svg>
            Log Out
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProfileDashboard
