// ─── Candidate Dashboard ─────────────────────────────────────
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resumeService, applicationService, aiService } from '../services/apiServices';
import { StatsCard, ScoreRing, Loader, EmptyState } from '../components/UIComponents';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      resumeService.getAll().then(r => setResumes(r.data.data.resumes)).catch(() => {}),
      applicationService.getMyApplications().then(r => setApplications(r.data.data.applications)).catch(() => {}),
      aiService.getRecommendations().then(r => setRecommendations(r.data.data.jobs)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;

  const latestResume = resumes[0];
  const atsScore = latestResume?.atsScore || 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Welcome, <span className="gradient-text">{user.name}</span></h1>
        <p>Your AI-powered career hub</p>
      </div>

      {/* Stats Row */}
      <div className="stats-row">
        <StatsCard icon="📄" label="Resumes" value={resumes.length} color="#6366f1" />
        <StatsCard icon="📋" label="Applications" value={applications.length} color="#8b5cf6" />
        <StatsCard icon="✅" label="Shortlisted" value={applications.filter(a => a.status === 'SHORTLISTED').length} color="#10b981" />
        <StatsCard icon="⏳" label="Pending" value={applications.filter(a => a.status === 'PENDING').length} color="#f59e0b" />
      </div>

      <div className="dashboard-grid">
        {/* ATS Score Section */}
        <div className="dashboard-card">
          <h2 className="card-title">📊 ATS Score</h2>
          {latestResume ? (
            <div className="ats-section">
              <ScoreRing score={atsScore} size={120} label="ATS Score" />
              <div className="ats-details">
                <p><strong>Resume:</strong> {latestResume.fileName}</p>
                <p><strong>Skills Detected:</strong></p>
                <div className="job-skills">
                  {latestResume.skills?.slice(0, 8).map(s => <span key={s} className="skill-tag">{s}</span>)}
                </div>
                {latestResume.aiAnalysis?.suggestions && (
                  <>
                    <p><strong>Suggestions:</strong></p>
                    <ul className="suggestion-list">
                      {latestResume.aiAnalysis.suggestions.slice(0, 3).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </>
                )}
              </div>
            </div>
          ) : (
            <EmptyState icon="📄" title="No Resume Uploaded" message="Upload your resume to get AI analysis."
              action={<Link to="/candidate/resume" className="btn btn-primary btn-sm">Upload Resume</Link>} />
          )}
        </div>

        {/* Applications */}
        <div className="dashboard-card">
          <h2 className="card-title">📋 Recent Applications</h2>
          {applications.length === 0 ? (
            <EmptyState icon="📋" title="No Applications" message="Apply for jobs to track them here."
              action={<Link to="/jobs" className="btn btn-primary btn-sm">Browse Jobs</Link>} />
          ) : (
            <div className="app-list">
              {applications.slice(0, 5).map(app => (
                <div key={app.id} className="app-item">
                  <div className="app-info">
                    <strong>{app.job?.title}</strong>
                    <span>{app.job?.company}</span>
                  </div>
                  <div className="app-right">
                    <span className={`badge badge-${app.status.toLowerCase()}`}>{app.status}</span>
                    {app.matchScore && <span className="match-score">{Math.round(app.matchScore)}% match</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Recommendations */}
        <div className="dashboard-card full-width">
          <h2 className="card-title">🎯 AI Job Recommendations</h2>
          {recommendations.length === 0 ? (
            <EmptyState icon="🎯" title="No Recommendations Yet" message="Upload a resume to get AI-powered job recommendations." />
          ) : (
            <div className="rec-grid">
              {recommendations.slice(0, 4).map(job => (
                <div key={job.id} className="rec-card">
                  <h3>{job.title}</h3>
                  <p>{job.company} • {job.location}</p>
                  <div className="job-skills">
                    {job.skills?.slice(0, 3).map(s => <span key={s} className="skill-tag">{s}</span>)}
                  </div>
                  <Link to="/jobs" className="btn btn-outline btn-sm">View</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <Link to="/candidate/resume" className="action-card">
          <span>📄</span><span>Upload Resume</span>
        </Link>
        <Link to="/jobs" className="action-card">
          <span>🔍</span><span>Browse Jobs</span>
        </Link>
        <Link to="/candidate/interview" className="action-card">
          <span>🎯</span><span>AI Interview Arena</span>
        </Link>
      </div>
    </div>
  );
}
