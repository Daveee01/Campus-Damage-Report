import { useEffect, useState } from 'react'
import { reportService } from '../services/api'

function TrackStatus() {
  const userData = localStorage.getItem('user')
  const user = userData ? JSON.parse(userData) : null
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewImage, setViewImage] = useState(null)
  const [selectedReport, setSelectedReport] = useState(null)

  useEffect(() => {
    const loadMyReports = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await reportService.trackMyReports()
        setReports(data.data || [])
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch your reports. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadMyReports()
  }, [])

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
        <p className="page-subtitle">Viewing all submitted reports for {user?.name || 'your account'}</p>
      </div>

      {loading && (
        <div className="loading" style={{ minHeight: '160px' }}>
          <div className="spinner"></div>
        </div>
      )}

      {error && (
        <div className="alert alert-error" style={{ maxWidth: '500px', margin: '0 auto 1rem' }}>
          {error}
        </div>
      )}

      {!loading && reports.length === 0 && (
        <div className="empty-state">
          <div className="empty-illustration">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3>No reports found</h3>
          <p className="text-muted">You have not submitted any reports yet.</p>
        </div>
      )}

      {!loading && reports.length > 0 && (
        <div className="grid grid-2">
          {reports.map((report) => (
            <div key={report.id} className="card report-card" onClick={() => setSelectedReport(report)} style={{ cursor: 'pointer' }}>
              {report.image_url && (
                <img 
                  src={report.image_url} 
                  alt={report.title}
                  className="report-card-img"
                  onClick={(e) => {
                    e.stopPropagation()
                    setViewImage(report.image_url)
                  }}
                  loading="lazy"
                  decoding="async"
                  width="640"
                  height="360"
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
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ marginTop: '1rem' }}
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedReport(report)
                }}
              >
                View Details
              </button>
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

      {selectedReport && (
        <div className="modal-overlay" onClick={() => setSelectedReport(null)}>
          <div className="modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{selectedReport.title}</h2>
              <button className="modal-close" onClick={() => setSelectedReport(null)}>&times;</button>
            </div>

            {selectedReport.image_url && (
              <img
                src={selectedReport.image_url}
                alt={selectedReport.title}
                className="report-detail-img"
                loading="lazy"
                decoding="async"
              />
            )}

            <div className="report-detail-info">
              <div className="report-detail-item">
                <div className="report-detail-text">
                  <h4>Status</h4>
                  <p>
                    <span className={`status-badge ${getStatusClass(selectedReport.status)}`}>
                      {selectedReport.status.replace('-', ' ')}
                    </span>
                  </p>
                </div>
              </div>

              <div className="report-detail-item">
                <div className="report-detail-text">
                  <h4>Category</h4>
                  <p>{selectedReport.category}</p>
                </div>
              </div>

              <div className="report-detail-item">
                <div className="report-detail-text">
                  <h4>Location</h4>
                  <p>{selectedReport.location}</p>
                </div>
              </div>

              <div className="report-detail-item">
                <div className="report-detail-text">
                  <h4>Reporter</h4>
                  <p>{selectedReport.reporter_name} ({selectedReport.reporter_nim})</p>
                </div>
              </div>

              <div className="report-detail-item">
                <div className="report-detail-text">
                  <h4>Submitted At</h4>
                  <p>{formatDate(selectedReport.created_at)}</p>
                </div>
              </div>

              {selectedReport.updated_at && (
                <div className="report-detail-item">
                  <div className="report-detail-text">
                    <h4>Last Updated</h4>
                    <p>{formatDate(selectedReport.updated_at)}</p>
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginTop: '1rem' }}>
              <h4 style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Description</h4>
              <p style={{ color: 'var(--text)', lineHeight: 1.6 }}>{selectedReport.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TrackStatus