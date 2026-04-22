import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { reportService, imageService } from '../services/api'

function SubmitReport() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [preview, setPreview] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    category: '',
    image_url: '',
  })
  const [selectedFile, setSelectedFile] = useState(null)

  const categories = [
    { value: 'Electrical', icon: 'electrical', label: 'Electrical' },
    { value: 'Plumbing', icon: 'plumbing', label: 'Plumbing' },
    { value: 'Furniture', icon: 'furniture', label: 'Furniture' },
    { value: 'Building Structure', icon: 'building', label: 'Building Structure' },
    { value: 'Safety Equipment', icon: 'safety', label: 'Safety Equipment' },
    { value: 'Landscaping', icon: 'land', label: 'Landscaping' },
    { value: 'Other', icon: 'other', label: 'Other' },
  ]

  const renderCategoryIcon = (icon) => {
    const icons = {
      electrical: <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />,
      plumbing: <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.341A8 8 0 118.659 4.572l2.068 2.069a3 3 0 004.243 4.243l2.069 2.068z" />,
      furniture: <path strokeLinecap="round" strokeLinejoin="round" d="M4 21v-4m0 0h16m-16 0V7a2 2 0 012-2h12a2 2 0 012 2v10M8 7v10m8-10v10" />,
      building: <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />,
      safety: <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 4v5c0 5-3.5 9-7 10-3.5-1-7-5-7-10V7l7-4z" />,
      land: <path strokeLinecap="round" strokeLinejoin="round" d="M5 21h14M7 21V10a5 5 0 0110 0v11M12 3v2" />,
      other: <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M4 12a8 8 0 1116 0 8 8 0 01-16 0z" />,
    }
    return (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        {icons[icon]}
      </svg>
    )
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB')
        return
      }
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setSelectedFile(null)
    setPreview(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      let imageUrl = formData.image_url

      if (selectedFile) {
        setUploading(true)
        const uploadData = await imageService.uploadImage(selectedFile)
        imageUrl = uploadData.image_url
        setUploading(false)
      }

      const reportData = {
        ...formData,
        image_url: imageUrl,
      }

      await reportService.createReport(reportData)
      setSuccess('Report submitted successfully!')
      setFormData({
        title: '',
        description: '',
        location: '',
        category: '',
        image_url: '',
      })
      setPreview(null)
      setSelectedFile(null)
      const user = JSON.parse(localStorage.getItem('user'))
      navigate('/track/' + user.nim)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit report. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <div className="page-header text-center mb-8">
        <h1 className="page-title">Submit Damage Report</h1>
        <p className="page-subtitle">Help us maintain a better campus by reporting damages</p>
      </div>

      <div className="card" style={{ maxWidth: '640px', margin: '0 auto' }}>
        {error && (
          <div className="alert alert-error">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Report Title *</label>
            <input
              type="text"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Broken light in Building A, Room 101"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category *</label>
            <div className="category-grid">
              {categories.map((cat) => (
                <label
                  key={cat.value}
                  className={`category-option ${formData.category === cat.value ? 'active' : ''}`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={cat.value}
                    checked={formData.category === cat.value}
                    onChange={handleChange}
                    required
                  />
                  <span className="category-icon">{renderCategoryIcon(cat.icon)}</span>
                  <span className="category-label">{cat.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Location *</label>
            <input
              type="text"
              name="location"
              className="form-input"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., Building A, Room 101, Library, etc."
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              name="description"
              className="form-textarea"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the damage in detail. Include any relevant information that might help..."
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ marginRight: '6px', verticalAlign: 'middle' }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Upload Photo (Max 5MB)
            </label>
            <div className="upload-area">
              {preview ? (
                <div className="image-preview">
                  <img src={preview} alt="Preview" />
                  <button type="button" className="image-preview-remove" onClick={removeImage}>
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="upload-placeholder">
                  <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p>Click to upload or drag and drop</p>
                  <span>PNG, JPG, GIF up to 5MB</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="upload-input"
                  />
                </div>
              )}
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary w-full btn-lg" 
            disabled={loading || uploading}
            style={{ marginTop: '1rem' }}
          >
            {uploading ? (
              <span className="flex items-center gap-2">
                <span className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></span>
                Uploading image...
              </span>
            ) : loading ? (
              <span className="flex items-center gap-2">
                <span className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></span>
                Submitting report...
              </span>
            ) : (
              <>
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Submit Report
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default SubmitReport
