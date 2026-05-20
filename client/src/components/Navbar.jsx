// ─── Navbar Component ────────────────────────────────────────
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout, isRecruiter, isCandidate } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <span className="logo-icon">◆</span>
          <span className="logo-text">HireSense<span className="logo-ai">AI</span></span>
        </Link>

        <div className="nav-links">
          <Link to="/jobs" className="nav-link">Jobs</Link>

          {user ? (
            <>
              {isCandidate && (
                <>
                  <Link to="/candidate/dashboard" className="nav-link">Dashboard</Link>
                  <Link to="/candidate/resume" className="nav-link">Resume</Link>
                  <Link to="/candidate/interview" className="nav-link nav-link-highlight">🎯 AI Interview</Link>
                </>
              )}
              {isRecruiter && (
                <>
                  <Link to="/recruiter/dashboard" className="nav-link">Dashboard</Link>
                  <Link to="/recruiter/post-job" className="nav-link">Post Job</Link>
                </>
              )}
              <div className="nav-user">
                <span className="nav-user-name">{user.name}</span>
                <span className="nav-user-role">{user.role}</span>
                <button onClick={handleLogout} className="btn btn-outline btn-sm">Logout</button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}

          <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
            {isDark ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </nav>
  );
}
