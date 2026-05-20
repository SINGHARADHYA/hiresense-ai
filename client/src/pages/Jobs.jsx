// ─── Jobs Listing Page ───────────────────────────────────────
import { useState, useEffect } from 'react';
import { jobService, applicationService, resumeService } from '../services/apiServices';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { JobCard, Loader, EmptyState } from '../components/UIComponents';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const { user, isCandidate } = useAuth();
  const toast = useToast();
  const [selectedJob, setSelectedJob] = useState(null);
  const [resumes, setResumes] = useState([]);

  useEffect(() => {
    fetchJobs();
    if (isCandidate) fetchResumes();
  }, [search, filter]);

  const fetchJobs = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (filter) params.type = filter;
      const res = await jobService.getAll(params);
      setJobs(res.data.data.jobs);
    } catch (err) {
      toast.error('Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  };

  const fetchResumes = async () => {
    try {
      const res = await resumeService.getAll();
      setResumes(res.data.data.resumes);
    } catch {}
  };

  const handleApply = async (job) => {
    if (!user) return toast.warning('Please login to apply.');
    if (!isCandidate) return toast.warning('Only candidates can apply.');
    try {
      await applicationService.apply({
        jobId: job.id,
        resumeId: resumes[0]?.id || null,
      });
      toast.success(`Applied for ${job.title}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed.');
    }
  };

  if (loading) return <Loader text="Loading jobs..." />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Browse <span className="gradient-text">Opportunities</span></h1>
        <p>Find your next career move with AI-powered matching</p>
      </div>

      {/* Search & Filter */}
      <div className="search-bar">
        <input type="text" placeholder="🔍 Search jobs, companies, skills..."
          value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="search-select">
          <option value="">All Types</option>
          <option value="FULL_TIME">Full Time</option>
          <option value="PART_TIME">Part Time</option>
          <option value="CONTRACT">Contract</option>
          <option value="REMOTE">Remote</option>
          <option value="INTERNSHIP">Internship</option>
        </select>
      </div>

      {/* Job Grid */}
      {jobs.length === 0 ? (
        <EmptyState icon="🔍" title="No Jobs Found" message="Try adjusting your search or filters." />
      ) : (
        <div className="jobs-grid">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} showApply={isCandidate}
              onView={setSelectedJob} onApply={handleApply} />
          ))}
        </div>
      )}

      {/* Job Detail Modal */}
      {selectedJob && (
        <div className="modal-overlay" onClick={() => setSelectedJob(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedJob(null)}>✕</button>
            <h2>{selectedJob.title}</h2>
            <p className="job-company">{selectedJob.company}</p>
            <div className="job-meta">
              <span>📍 {selectedJob.location}</span>
              {selectedJob.salary && <span>💰 {selectedJob.salary}</span>}
              <span>📋 {selectedJob.type?.replace('_', ' ')}</span>
            </div>
            <div className="modal-section">
              <h3>Description</h3>
              <p>{selectedJob.description}</p>
            </div>
            {selectedJob.requirements?.length > 0 && (
              <div className="modal-section">
                <h3>Requirements</h3>
                <ul>{selectedJob.requirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
              </div>
            )}
            {selectedJob.skills?.length > 0 && (
              <div className="modal-section">
                <h3>Skills</h3>
                <div className="job-skills">
                  {selectedJob.skills.map((s) => <span key={s} className="skill-tag">{s}</span>)}
                </div>
              </div>
            )}
            {isCandidate && (
              <button className="btn btn-primary btn-full" onClick={() => { handleApply(selectedJob); setSelectedJob(null); }}>
                Apply for this Position
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
