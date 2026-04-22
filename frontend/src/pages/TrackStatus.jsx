import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { reportService } from '../services/api'

function TrackStatus() {
  const params = useParams()
  const [nim, setNim] = useState(params.nim || '')
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')
  const [viewImage, setViewImage] = useState(null)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!nim) return

    setLoading(true)
    setError('')
    setSearched(true)

    try {
      const data = await reportService.trackReports(nim)
      setReports(data.data || [])
    } catch (err) {
      setError('Failed to fetch reports. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getStatusClass = (status) => {
    const classes = {
      pending: 'status-pending',
      'in-progress': 'status-in-progress',
      completed: 'status-completed',
      rejected: 'status-rejected',
    }
    return classes[status] || 'status-pending'
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusIcon = (status) => {
    const icons = {
      pending: (
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      'in-progress': (
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
      completed: (
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      rejected: (
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    }
    return icons[status] || icons.pending
  }

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <div className="page-header text-center mb-8">
        <h1 className="page-title">Track Your Reports</h1>
        <p className="page-subtitle">Enter your NIM to view the status of your submitted reports</p>
      </div>

      <div className="card" style={{ maxWidth: '500px', margin: '0 auto 2rem' }}>
        <form onSubmit={handleSearch}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Your NIM</label>
            <div className="search-wrapper">
              <input
                type="text"
                className="form-input"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                placeholder="Enter your NIM"
                required
              />
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? (
                  <span className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></span>
                ) : (
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {error && (
        <div className="alert alert-error" style={{ maxWidth: '500px', margin: '0 auto 1rem' }}>
          {error}
        </div>
      )}

      {searched && !loading && reports.length === 0 && (
        <div className="empty-state">
          <div className="empty-illustration">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3>No reports found</h3>
          <p className="text-muted">No reports found for NIM: {nim}</p>
        </div>
      )}

      {reports.length > 0 && (
        <div className="grid grid-2">
          {reports.map((report) => (
            <div key={report.id} className="card report-card">
              {report.image_url && (
                <img 
                  src={report.image_url} 
                  alt={report.title}
                  className="report-card-img"
                  onClick={() => setViewImage(report.image_url)}
                  style={{ cursor: 'pointer' }}
                />
              )}
              <div className="report-header">
                <h3 className="report-title">{report.title}</h3>
                <span className={`status-badge ${getStatusClass(report.status)}`}>
                  {getStatusIcon(report.status)}
                  <span style={{ marginLeft: '4px' }}>{report.status.replace('-', ' ')}</span>
                </span>
              </div>
              <div className="report-meta">
                <span>
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  {report.location}
                </span>
                <span>
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  {report.category}
                </span>
              </div>
              <p className="report-description">{report.description}</p>
              <div className="report-meta" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                <span>
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {formatDate(report.created_at)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewImage && (
        <div className="modal-overlay" onClick={() => setViewImage(null)}>
          <div className="modal" style={{ maxWidth: '90vw', maxHeight: '90vh', padding: '0.5rem' }} onClick={(e) => e.stopPropagation()}>
            <img src={viewImage} alt="Full size" style={{ maxWidth: '100%', maxHeight: '85vh', objectFit: 'contain' }} />
            <button 
              className="btn btn-secondary w-full" 
              style={{ marginTop: '0.5rem' }}
              onClick={() => setViewImage(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TrackStatus