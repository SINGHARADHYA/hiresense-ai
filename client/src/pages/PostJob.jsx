// ─── Post Job Page ───────────────────────────────────────────
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobService } from '../services/apiServices';
import { useToast } from '../context/ToastContext';

export default function PostJob() {
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', company: '', description: '', location: '',
    salary: '', type: 'FULL_TIME', experience: '',
    requirements: '', skills: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await jobService.create({
        ...form,
        requirements: form.requirements.split('\n').filter(Boolean),
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
      });
      toast.success('Job posted successfully!');
      navigate('/recruiter/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job.');
    } finally { setLoading(false); }
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📝 Post a <span className="gradient-text">New Job</span></h1>
        <p>Create a job listing and find the best candidates with AI</p>
      </div>
      <div className="dashboard-card">
        <form onSubmit={handleSubmit} className="post-job-form">
          <div className="form-row">
            <div className="form-group">
              <label>Job Title *</label>
              <input type="text" required placeholder="e.g. Senior React Developer" value={form.title} onChange={update('title')} />
            </div>
            <div className="form-group">
              <label>Company *</label>
              <input type="text" required placeholder="e.g. TechCorp" value={form.company} onChange={update('company')} />
            </div>
          </div>
          <div className="form-group">
            <label>Description *</label>
            <textarea required rows={4} placeholder="Describe the role..." value={form.description} onChange={update('description')} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Location *</label>
              <input type="text" required placeholder="e.g. San Francisco, CA" value={form.location} onChange={update('location')} />
            </div>
            <div className="form-group">
              <label>Salary</label>
              <input type="text" placeholder="e.g. $120,000 - $160,000" value={form.salary} onChange={update('salary')} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Job Type</label>
              <select value={form.type} onChange={update('type')}>
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="REMOTE">Remote</option>
                <option value="INTERNSHIP">Internship</option>
              </select>
            </div>
            <div className="form-group">
              <label>Experience</label>
              <input type="text" placeholder="e.g. 3-5 years" value={form.experience} onChange={update('experience')} />
            </div>
          </div>
          <div className="form-group">
            <label>Required Skills (comma-separated)</label>
            <input type="text" placeholder="e.g. React, Node.js, TypeScript" value={form.skills} onChange={update('skills')} />
          </div>
          <div className="form-group">
            <label>Requirements (one per line)</label>
            <textarea rows={4} placeholder="5+ years React experience&#10;TypeScript proficiency&#10;..." value={form.requirements} onChange={update('requirements')} />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <><span className="spinner-sm" /> Posting...</> : '🚀 Post Job'}
          </button>
        </form>
      </div>
    </div>
  );
}
