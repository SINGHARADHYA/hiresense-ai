// ─── Landing Page ────────────────────────────────────────────
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user, isRecruiter } = useAuth();

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="hero-badge">🚀 AI-Powered Recruitment Platform</div>
          <h1 className="hero-title">
            Hire Smarter with
            <span className="gradient-text"> AI Intelligence</span>
          </h1>
          <p className="hero-subtitle">
            HireSense AI revolutionizes recruitment with AI-driven resume analysis,
            ATS scoring, skill matching, and intelligent interview preparation.
          </p>
          <div className="hero-actions">
            {user ? (
              <Link to={isRecruiter ? '/recruiter/dashboard' : '/candidate/dashboard'} className="btn btn-primary btn-lg">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/signup" className="btn btn-primary btn-lg">Get Started Free →</Link>
                <Link to="/jobs" className="btn btn-glass btn-lg">Browse Jobs</Link>
              </>
            )}
          </div>
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat-value">10K+</span>
              <span className="hero-stat-label">Jobs Posted</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-value">50K+</span>
              <span className="hero-stat-label">Resumes Analyzed</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-value">95%</span>
              <span className="hero-stat-label">Match Accuracy</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2 className="section-title">Powered by <span className="gradient-text">Advanced AI</span></h2>
        <p className="section-subtitle">Everything you need for modern recruitment</p>
        <div className="features-grid">
          {[
            { icon: '📄', title: 'Smart Resume Parsing', desc: 'AI extracts skills, experience, and education from PDFs instantly.' },
            { icon: '📊', title: 'ATS Score Analysis', desc: 'Get detailed ATS compatibility scores with actionable suggestions.' },
            { icon: '🎯', title: 'Skill Matching', desc: 'AI matches candidate skills to job requirements with precision.' },
            { icon: '🤖', title: 'Interview Questions', desc: 'Generate role-specific interview questions with expected answers.' },
            { icon: '📈', title: 'Candidate Ranking', desc: 'AI ranks applicants by match score for faster hiring decisions.' },
            { icon: '🔒', title: 'Secure & Private', desc: 'Enterprise-grade security with JWT authentication and encryption.' },
          ].map((f) => (
            <div key={f.title} className="feature-card">
              <span className="feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-card">
          <h2>Ready to Transform Your Hiring?</h2>
          <p>Join thousands of recruiters and candidates using AI to find the perfect match.</p>
          <div className="cta-actions">
            <Link to="/signup?role=CANDIDATE" className="btn btn-primary btn-lg">I'm a Candidate</Link>
            <Link to="/signup?role=RECRUITER" className="btn btn-glass btn-lg">I'm a Recruiter</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="logo-icon">◆</span>
            <span className="logo-text">HireSense<span className="logo-ai">AI</span></span>
          </div>
          <p className="footer-text">© 2025 HireSense AI. Built with ❤️ and Artificial Intelligence.</p>
        </div>
      </footer>
    </div>
  );
}
