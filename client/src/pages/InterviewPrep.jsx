// ─── AI Interview Prep Page ──────────────────────────────────
import { useState, useEffect } from 'react';
import { aiService } from '../services/apiServices';
import { useToast } from '../context/ToastContext';
import { Loader, EmptyState } from '../components/UIComponents';

export default function InterviewPrep() {
  const [form, setForm] = useState({ jobTitle: '', skills: '', difficulty: 'medium' });
  const [questions, setQuestions] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [histLoading, setHistLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    aiService.getMyInterviews()
      .then(r => setHistory(r.data.data.reports))
      .catch(() => {})
      .finally(() => setHistLoading(false));
  }, []);

  const generate = async (e) => {
    e.preventDefault();
    if (!form.jobTitle) return toast.warning('Enter a job title.');
    setLoading(true);
    try {
      const skills = form.skills.split(',').map(s => s.trim()).filter(Boolean);
      const res = await aiService.generateQuestions({ jobTitle: form.jobTitle, skills, difficulty: form.difficulty });
      setQuestions(res.data.data.report.questions);
      toast.success('Questions generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🤖 AI Interview <span className="gradient-text">Prep</span></h1>
        <p>Generate role-specific interview questions with AI</p>
      </div>

      {/* Generator Form */}
      <div className="dashboard-card">
        <form onSubmit={generate} className="interview-form">
          <div className="form-row">
            <div className="form-group">
              <label>Job Title</label>
              <input type="text" placeholder="e.g. React Developer" value={form.jobTitle}
                onChange={e => setForm({ ...form, jobTitle: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Skills (comma-separated)</label>
              <input type="text" placeholder="e.g. React, Node.js, SQL" value={form.skills}
                onChange={e => setForm({ ...form, skills: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Difficulty</label>
              <select value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <><span className="spinner-sm" /> Generating...</> : '✨ Generate Questions'}
          </button>
        </form>
      </div>

      {/* Generated Questions */}
      {questions && (
        <div className="dashboard-card">
          <h2 className="card-title">Generated Questions</h2>
          <div className="questions-list">
            {questions.map((q, i) => (
              <div key={q.id || i} className="question-card">
                <div className="question-header">
                  <span className="question-num">Q{i + 1}</span>
                  <span className={`badge badge-${q.difficulty}`}>{q.difficulty}</span>
                  <span className="badge badge-outline">{q.type}</span>
                </div>
                <p className="question-text">{q.question}</p>
                <details className="question-answer">
                  <summary>View Expected Answer</summary>
                  <p>{q.expectedAnswer}</p>
                </details>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      <div className="dashboard-card">
        <h2 className="card-title">📚 Previous Sessions</h2>
        {histLoading ? <Loader /> : history.length === 0 ? (
          <EmptyState icon="📚" title="No Sessions Yet" message="Generate your first set of questions above." />
        ) : (
          <div className="session-list">
            {history.slice(0, 5).map(h => (
              <div key={h.id} className="session-item" onClick={() => setQuestions(h.questions)}>
                <strong>{h.jobTitle}</strong>
                <span className={`badge badge-${h.difficulty}`}>{h.difficulty}</span>
                <span className="session-date">{new Date(h.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
