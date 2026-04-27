import { useState, useEffect } from 'react'
import { reportService } from '../services/api'

function AdminPanel() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [viewImage, setViewImage] = useState(null)
  const [selectedReport, setSelectedReport] = useState(null)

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

  const handleStatusUpdate = async (reportId, newStatus) => {
    try {
      await reportService.updateReportStatus(reportId, newStatus)
      fetchReports()
      setSelectedReport(null)
    } catch (err) {
      console.error('Failed to update status:', err)
    }
  }

  // FUNGSI BARU UNTUK DELETE
  const handleDeleteReport = async (reportId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this report? This action cannot be undone.");
    if (confirmDelete) {
      try {
        await reportService.deleteReport(reportId);
        fetchReports(); // Refresh data setelah berhasil dihapus
        setSelectedReport(null); // Tutup modal jika sedang terbuka
      } catch (err) {
        console.error('Failed to delete report:', err);
        alert('Failed to delete the report. Check console for details.');
      }
    }
  }

  const uniqueCategories = ['all', ...new Set(reports.map(r => r.category).filter(Boolean))]

  const filteredReports = reports.filter(r => {
    const matchStatus = filter === 'all' || r.status === filter;
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    return matchStatus && matchCategory;
  })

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

  const stats = {
    total: reports.length,
    pending: reports.filter(r => r.status === 'pending').length,
    inProgress: reports.filter(r => r.status === 'in-progress').length,
    completed: reports.filter(r => r.status === 'completed').length,
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="container" style={{ padding: '2rem 1.5rem' }}>
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Manage and track all campus damage reports</p>
      </div>

      <div className="grid grid-4" style={{ marginBottom: '2.5rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
          <div className="stat-number" style={{ fontSize: '2rem' }}>{stats.total}</div>
          <div className="stat-label">Total Reports</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1.5rem', borderLeft: '4px solid #F59E0B' }}>
          <div className="stat-number" style={{ fontSize: '2rem', color: '#F59E0B' }}>{stats.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1.5rem', borderLeft: '4px solid #3B82F6' }}>
          <div className="stat-number" style={{ fontSize: '2rem', color: '#3B82F6' }}>{stats.inProgress}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1.5rem', borderLeft: '4px solid #22C55E' }}>
          <div className="stat-number" style={{ fontSize: '2rem', color: '#22C55E' }}>{stats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, color: 'var(--text-muted)', minWidth: '135px' }}>
            Filter by Category:
          </span>
          <div className="status-filter" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
            {uniqueCategories.map(cat => (
              <button
                key={cat}
                className={`filter-btn ${categoryFilter === cat ? 'active' : ''}`}
                onClick={() => setCategoryFilter(cat)}
                style={{ textTransform: 'capitalize' }}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, color: 'var(--text-muted)', minWidth: '135px' }}>
            Filter by Status:
          </span>
          <div className="status-filter" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({stats.total})
            </button>
            <button
              className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              Pending ({stats.pending})
            </button>
            <button
              className={`filter-btn ${filter === 'in-progress' ? 'active' : ''}`}
              onClick={() => setFilter('in-progress')}
            >
              In Progress ({stats.inProgress})
            </button>
            <button
              className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >
              Completed ({stats.completed})
            </button>
          </div>
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="empty-state">
          <div className="empty-illustration">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3>No reports found</h3>
          <p className="text-muted">No reports match the selected filters</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: '60px' }}>Photo</th>
                  <th>Title</th>
                  <th>Location</th>
                  <th>Category</th>
                  <th>Reporter</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th style={{ width: '150px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report) => (
                  <tr key={report.id}>
                    <td>
                      {report.image_url ? (
                        <img
                          src={report.image_url}
                          alt={report.title}
                          className="table-img-thumb"
                          onClick={() => setViewImage(report.image_url)}
                          loading="lazy"
                          decoding="async"
                          width="96"
                          height="96"
                        />
                      ) : (
                        <div style={{ 
                          width: '48px', 
                          height: '48px', 
                          background: 'var(--background)', 
                          borderRadius: 'var(--radius-sm)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--text-muted)'
                        }}>
                          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {report.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {report.description}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.875rem' }}>{report.location}</td>
                    <td>
                      <span style={{ 
                        padding: '0.25rem 0.5rem', 
                        background: 'var(--background)', 
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 500
                      }}>
                        {report.category}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{report.reporter_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{report.reporter_nim}</div>
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusClass(report.status)}`}>
                        {report.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {formatDate(report.created_at)}
                    </td>
                    <td>
                      <div className="action-buttons">
                        {report.status === 'pending' && (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => handleStatusUpdate(report.id, 'in-progress')}
                            title="Start working"
                          >
                            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                            </svg>
                          </button>
                        )}
                        {report.status === 'in-progress' && (
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => handleStatusUpdate(report.id, 'completed')}
                            title="Mark completed"
                          >
                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </button>
                        )}
                        {report.status !== 'completed' && report.status !== 'rejected' && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleStatusUpdate(report.id, 'rejected')}
                            title="Reject"
                          >
                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                        <button
                          className="btn btn-sm btn-ghost"
                          onClick={() => setSelectedReport(report)}
                          title="View details"
                        >
                          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        {/* TOMBOL DELETE BARU */}
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteReport(report.id)}
                          title="Delete permanently"
                          style={{ background: '#EF4444', color: 'white', border: 'none' }}
                        >
                          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal View Image */}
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

      {/* Modal Report Detail */}
      {selectedReport && (
        <div className="modal-overlay" onClick={() => setSelectedReport(null)}>
          <div className="modal" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{selectedReport.title}</h2>
              <button className="modal-close" onClick={() => setSelectedReport(null)}>&times;</button>
            </div>
            
            {selectedReport.image_url && (
              <img 
                src={selectedReport.image_url} 
                alt={selectedReport.title} 
                className="report-detail-img"
              />
            )}
            
            <div className="report-detail-info">
              {/* ... Isi detail lainnya tetap sama ... */}
              <div className="report-detail-item">
                <div className="report-detail-icon">
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="report-detail-text">
                  <h4>Location</h4>
                  <p>{selectedReport.location}</p>
                </div>
              </div>
              
              <div className="report-detail-item">
                <div className="report-detail-icon">
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <div className="report-detail-text">
                  <h4>Category</h4>
                  <p>{selectedReport.category}</p>
                </div>
              </div>

              <div className="report-detail-item">
                <div className="report-detail-icon">
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="report-detail-text">
                  <h4>Reporter</h4>
                  <p>{selectedReport.reporter_name} ({selectedReport.reporter_nim})</p>
                </div>
              </div>

              <div className="report-detail-item">
                <div className="report-detail-icon">
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="report-detail-text">
                  <h4>Submitted</h4>
                  <p>{formatDate(selectedReport.created_at)}</p>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <h4 style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Description</h4>
              <p style={{ color: 'var(--text)', lineHeight: 1.6 }}>{selectedReport.description}</p>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem' }}>
              {selectedReport.status === 'pending' && (
                <button className="btn btn-primary" onClick={() => handleStatusUpdate(selectedReport.id, 'in-progress')}>
                  Start Working
                </button>
              )}
              {selectedReport.status === 'in-progress' && (
                <button className="btn btn-success" onClick={() => handleStatusUpdate(selectedReport.id, 'completed')}>
                  Mark Completed
                </button>
              )}
              {selectedReport.status !== 'completed' && selectedReport.status !== 'rejected' && (
                <button className="btn btn-danger" onClick={() => handleStatusUpdate(selectedReport.id, 'rejected')}>
                  Reject
                </button>
              )}
              {/* Tombol Delete di dalam Modal */}
              <button 
                className="btn" 
                style={{ background: '#EF4444', color: 'white', marginLeft: 'auto' }} 
                onClick={() => handleDeleteReport(selectedReport.id)}
              >
                Delete Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPanel