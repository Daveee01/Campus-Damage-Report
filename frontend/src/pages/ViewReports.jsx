import { useState, useEffect } from 'react'
import { reportService } from '../services/api'

function ViewReports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [viewImage, setViewImage] = useState(null)

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      const data = await reportService.getReports()
      setReports(data.data || [])
    } catch (err) {
      console.error('Failed to fetch reports:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredReports = filter === 'all' 
    ? reports 
    : reports.filter(r => r.status === filter)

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
    })
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <div className="page-header">
        <h1 className="page-title">All Reports</h1>
        <p className="page-subtitle">View all campus damage reports from students</p>
      </div>

      <div className="status-filter">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({reports.length})
        </button>
        <button 
          className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          Pending ({reports.filter(r => r.status === 'pending').length})
        </button>
        <button 
          className={`filter-btn ${filter === 'in-progress' ? 'active' : ''}`}
          onClick={() => setFilter('in-progress')}
        >
          In Progress ({reports.filter(r => r.status === 'in-progress').length})
        </button>
        <button 
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          Completed ({reports.filter(r => r.status === 'completed').length})
        </button>
      </div>

      {filteredReports.length === 0 ? (
        <div className="empty-state">
          <div className="empty-illustration">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3>No reports found</h3>
          <p className="text-muted">No reports match the selected filter</p>
        </div>
      ) : (
        <div className="grid grid-2">
          {filteredReports.map((report) => (
            <div key={report.id} className="card report-card">
              {report.image_url && (
                <img 
                  src={report.image_url} 
                  alt={report.title}
                  className="report-card-img"
                  onClick={() => setViewImage(report.image_url)}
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
                  {report.status.replace('-', ' ')}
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
              <div className="report-meta" style={{ marginTop: '0.75rem', marginBottom: 0, borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                <span>
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {report.reporter_name}
                </span>
                <span className="font-mono" style={{ fontSize: '0.75rem' }}>{report.reporter_nim}</span>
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

export default ViewReports