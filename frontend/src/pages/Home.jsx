import { Link } from 'react-router-dom'

function Home() {
  const rawUser = localStorage.getItem('user')
  const user = rawUser ? JSON.parse(rawUser) : null

  return (
    <div>
      <div className="hero">
        <div className="container">
          <h1>Fix The Campus, Together</h1>
          <p>
            This is not a passive complaint box. It is a live repair board where students and admins
            move issues from spotted to solved.
          </p>
          <div className="hero-buttons">
            {user?.role !== 'admin' && (
              <Link to="/submit" className="btn btn-secondary btn-lg" style={{ background: 'white', color: '#4F46E5' }}>
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Submit Report
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className="btn btn-secondary btn-lg" style={{ background: 'white', color: '#4F46E5' }}>
                Open Dashboard
              </Link>
            )}
            <Link to="/track" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '2px solid white' }}>
              Track Progress
            </Link>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="signal-grid">
          <div className="signal-card">
            <div className="signal-label">01</div>
            <h3>Spot</h3>
            <p>Find broken campus facilities and record exact location + photo.</p>
          </div>
          <div className="signal-card">
            <div className="signal-label">02</div>
            <h3>Submit</h3>
            <p>Send one clean report with category and proof in less than one minute.</p>
          </div>
          <div className="signal-card">
            <div className="signal-label">03</div>
            <h3>Solve</h3>
            <p>Admin team updates status so everyone sees real repair progress.</p>
          </div>
        </div>
      </div>

      <div className="features">
        <div className="container">
          <h2 className="section-title">Built For Campus Reality</h2>
          <p className="section-subtitle">Fast reporting, transparent progress, no dead-end forms</p>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <h3 className="feature-title">Real Photo Evidence</h3>
              <p className="feature-description">
                Upload actual photo files, not links. Every issue has visual proof.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h3 className="feature-title">Personal Timeline</h3>
              <p className="feature-description">
                Check all your reports by NIM and see exactly where each case is stuck.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="feature-title">Action Dashboard</h3>
              <p className="feature-description">
                Admin gets report queue, image preview, and status controls in one place.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-16">
        <div className="card text-center" style={{ padding: '3rem', border: '2px solid rgba(79,70,229,0.15)' }}>
          <h2 className="section-title mb-4">One Report Can Prevent A Bigger Problem</h2>
          <p className="section-subtitle mb-6" style={{ maxWidth: '100%' }}>
            Start with one issue you saw today. Keep the campus safe for everyone tomorrow.
          </p>
          {!user && (
            <div className="flex gap-4 justify-center">
              <Link to="/register" className="btn btn-primary btn-lg">
                Create Student Account
              </Link>
              <Link to="/login" className="btn btn-ghost btn-lg">
                Admin Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Home
