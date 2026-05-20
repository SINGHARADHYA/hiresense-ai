// ─── Resume Upload Page ──────────────────────────────────────
import { useState, useEffect, useRef } from 'react';
import { resumeService } from '../services/apiServices';
import { useToast } from '../context/ToastContext';
import { ScoreRing, Loader, EmptyState } from '../components/UIComponents';

export default function ResumeUpload() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileRef = useRef(null);
  const toast = useToast();

  useEffect(() => { fetchResumes(); }, []);

  const fetchResumes = async () => {
    try {
      const res = await resumeService.getAll();
      setResumes(res.data.data.resumes);
    } catch {} finally { setLoading(false); }
  };

  const handleUpload = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') return toast.error('Only PDF files allowed.');
    if (file.size > 5 * 1024 * 1024) return toast.error('File too large (max 5MB).');

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const res = await resumeService.upload(formData);
      toast.success('Resume uploaded and analyzed!');
      setResumes(prev => [res.data.data.resume, ...prev]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
    } finally { setUploading(false); }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleUpload(e.dataTransfer.files[0]);
  };

  const handleDelete = async (id) => {
    try {
      await resumeService.delete(id);
      setResumes(prev => prev.filter(r => r.id !== id));
      toast.success('Resume deleted.');
    } catch { toast.error('Failed to delete.'); }
  };

  if (loading) return <Loader />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📄 Resume <span className="gradient-text">Manager</span></h1>
        <p>Upload, analyze, and optimize your resume with AI</p>
      </div>

      {/* Upload Zone */}
      <div className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}>
        <input type="file" ref={fileRef} accept=".pdf" hidden
          onChange={(e) => handleUpload(e.target.files[0])} />
        {uploading ? (
          <div className="upload-loading">
            <div className="spinner" />
            <p>Analyzing resume with AI...</p>
          </div>
        ) : (
          <>
            <span className="upload-icon">📤</span>
            <h3>Drop your PDF resume here</h3>
            <p>or click to browse • Max 5MB • PDF only</p>
          </>
        )}
      </div>

      {/* Resume List */}
      {resumes.length === 0 ? (
        <EmptyState icon="📄" title="No Resumes" message="Upload your first resume to get started." />
      ) : (
        <div className="resume-list">
          {resumes.map(resume => (
            <div key={resume.id} className="resume-card">
              <div className="resume-header">
                <div>
                  <h3>{resume.fileName}</h3>
                  <span className="resume-meta">{(resume.fileSize / 1024).toFixed(1)} KB • {new Date(resume.createdAt).toLocaleDateString()}</span>
                </div>
                <ScoreRing score={resume.atsScore || 0} size={70} />
              </div>
              {resume.skills?.length > 0 && (
                <div className="job-skills">
                  {resume.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
                </div>
              )}
              {resume.aiAnalysis && (
                <div className="ai-insights">
                  <h4>AI Insights</h4>
                  {resume.aiAnalysis.strengths && (
                    <div><strong>Strengths:</strong>
                      <ul>{resume.aiAnalysis.strengths.slice(0, 3).map((s, i) => <li key={i}>✅ {s}</li>)}</ul>
                    </div>
                  )}
                  {resume.aiAnalysis.suggestions && (
                    <div><strong>Suggestions:</strong>
                      <ul>{resume.aiAnalysis.suggestions.slice(0, 3).map((s, i) => <li key={i}>💡 {s}</li>)}</ul>
                    </div>
                  )}
                </div>
              )}
              <div className="resume-actions">
                <button className="btn btn-outline btn-sm btn-danger" onClick={() => handleDelete(resume.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
