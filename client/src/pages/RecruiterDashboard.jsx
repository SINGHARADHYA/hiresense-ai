// ─── Recruiter Dashboard ─────────────────────────────────────
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { applicationService, jobService } from '../services/apiServices';
import { StatsCard, Loader, EmptyState } from '../components/UIComponents';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [appLoading, setAppLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      applicationService.getDashboardStats().then(r => setStats(r.data.data)),
      jobService.getMyJobs().then(r => setJobs(r.data.data.jobs)),
    ]).catch(() => toast.error('Failed to load dashboard.')).finally(() => setLoading(false));
  }, []);

  const viewApplicants = async (job) => {
    setSelectedJob(job);
    setAppLoading(true);
    try {
      const res = await applicationService.getJobApplicants(job.id);
      setApplicants(res.data.data.applicants);
    } catch { toast.error('Failed to load applicants.'); }
    finally { setAppLoading(false); }
  };

  const updateStatus = async (appId, status) => {
    try {
      await applicationService.updateStatus(appId, status);
      setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
      toast.success(`Application ${status.toLowerCase()}.`);
    } catch { toast.error('Failed to update.'); }
  };

  const deleteJob = async (jobId) => {
    try {
      await jobService.delete(jobId);
      setJobs(prev => prev.filter(j => j.id !== jobId));
      toast.success('Job deleted.');
    } catch { toast.error('Failed to delete.'); }
  };

  if (loading) return <Loader text="Loading dashboard..." />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Recruiter <span className="gradient-text">Dashboard</span></h1>
        <p>Manage jobs and candidates with AI insights</p>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <StatsCard icon="📋" label="Total Jobs" value={stats?.stats?.totalJobs || 0} color="#6366f1" />
        <StatsCard icon="✅" label="Active Jobs" value={stats?.stats?.activeJobs || 0} color="#10b981" />
        <StatsCard icon="👤" label="Applications" value={stats?.stats?.totalApplications || 0} color="#8b5cf6" />
        <StatsCard icon="⭐" label="Shortlisted" value={stats?.stats?.shortlisted || 0} color="#f59e0b" />
      </div>

      <div className="dashboard-grid">
        {/* My Jobs */}
        <div className="dashboard-card full-width">
          <div className="card-header-row">
            <h2 className="card-title">📋 My Job Postings</h2>
            <Link to="/recruiter/post-job" className="btn btn-primary btn-sm">+ Post New Job</Link>
          </div>
          {jobs.length === 0 ? (
            <EmptyState icon="📋" title="No Jobs Posted" message="Create your first job listing."
              action={<Link to="/recruiter/post-job" className="btn btn-primary btn-sm">Post Job</Link>} />
          ) : (
            <div className="recruiter-jobs-list">
              {jobs.map(job => (
                <div key={job.id} className="recruiter-job-item">
                  <div className="rj-info">
                    <strong>{job.title}</strong>
                    <span>{job.company} • {job.location}</span>
                    <span className={`badge badge-${job.status.toLowerCase()}`}>{job.status}</span>
                  </div>
                  <div className="rj-stats">
                    <span className="rj-count">{job._count?.applications || 0} applicants</span>
                  </div>
                  <div className="rj-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => viewApplicants(job)}>View Applicants</button>
                    <button className="btn btn-outline btn-sm btn-danger" onClick={() => deleteJob(job.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Applications */}
        <div className="dashboard-card full-width">
          <h2 className="card-title">🕐 Recent Applications</h2>
          {stats?.recentApplications?.length > 0 ? (
            <div className="app-list">
              {stats.recentApplications.map(app => (
                <div key={app.id} className="app-item">
                  <div className="app-info">
                    <strong>{app.candidate?.name}</strong>
                    <span>{app.job?.title}</span>
                  </div>
                  <span className={`badge badge-${app.status.toLowerCase()}`}>{app.status}</span>
                </div>
              ))}
            </div>
          ) : <EmptyState icon="🕐" title="No Applications" message="Applications will appear here when candidates apply." />}
        </div>
      </div>

      {/* Applicants Modal */}
      {selectedJob && (
        <div className="modal-overlay" onClick={() => setSelectedJob(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedJob(null)}>✕</button>
            <h2>Applicants for {selectedJob.title}</h2>
            {appLoading ? <Loader /> : applicants.length === 0 ? (
              <EmptyState icon="👤" title="No Applicants" message="No one has applied yet." />
            ) : (
              <div className="applicants-list">
                {applicants.map(app => (
                  <div key={app.id} className="applicant-card">
                    <div className="applicant-info">
                      <strong>{app.candidate?.name}</strong>
                      <span>{app.candidate?.email}</span>
                      {app.candidate?.skills && (
                        <div className="job-skills" style={{ marginTop: '0.5rem' }}>
                          {app.candidate.skills.slice(0, 4).map(s => <span key={s} className="skill-tag">{s}</span>)}
                        </div>
                      )}
                    </div>
                    <div className="applicant-scores">
                      {app.atsScore && <div className="score-pill">ATS: {Math.round(app.atsScore)}</div>}
                      {app.matchScore && <div className="score-pill match">Match: {Math.round(app.matchScore)}%</div>}
                    </div>
                    {app.aiSummary && <p className="ai-summary">{app.aiSummary}</p>}
                    <div className="applicant-actions">
                      <select value={app.status} onChange={e => updateStatus(app.id, e.target.value)} className="status-select">
                        <option value="PENDING">Pending</option>
                        <option value="REVIEWED">Reviewed</option>
                        <option value="SHORTLISTED">Shortlisted</option>
                        <option value="INTERVIEWED">Interviewed</option>
                        <option value="ACCEPTED">Accepted</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
