// ─── Interview Mode Selection Page ──────────────────────────
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

const MODES = [
  {
    id: 'text',
    icon: '💬',
    title: 'Text Interview',
    description: 'Answer questions by typing. Get real-time AI feedback on each response.',
    features: ['Type your answers', 'AI evaluates each response', 'Detailed feedback & scoring', 'Best for practice'],
    color: '#6366f1',
    gradient: 'linear-gradient(135deg, #6366f1, #818cf8)',
  },
  {
    id: 'mcq',
    icon: '📝',
    title: 'MCQ Quiz',
    description: 'Multiple choice questions to test your technical knowledge quickly.',
    features: ['Multiple choice format', 'Instant scoring', 'Explanations for answers', 'Quick assessment'],
    color: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
  },
  {
    id: 'video',
    icon: '🎥',
    title: 'Video Interview',
    description: 'Live camera interview with speech recognition. Closest to real interviews.',
    features: ['Live webcam recording', 'Speech-to-text answers', 'Real interview simulation', 'Body language practice'],
    color: '#ec4899',
    gradient: 'linear-gradient(135deg, #ec4899, #f472b6)',
  },
];

export default function InterviewSelect() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({
    jobTitle: '',
    skills: '',
    difficulty: 'medium',
    questionCount: '5',
  });
  const [selectedMode, setSelectedMode] = useState(null);

  const handleStart = () => {
    if (!form.jobTitle.trim()) {
      toast.warning('Please enter a job title.');
      return;
    }
    if (!selectedMode) {
      toast.warning('Please select an interview mode.');
      return;
    }

    const params = new URLSearchParams({
      jobTitle: form.jobTitle.trim(),
      skills: form.skills.trim(),
      difficulty: form.difficulty,
      questionCount: form.questionCount,
    });

    navigate(`/candidate/interview/${selectedMode}?${params.toString()}`);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🎯 AI Interview <span className="gradient-text">Arena</span></h1>
        <p>Choose your interview mode and practice with AI-powered feedback</p>
      </div>

      {/* Setup Form */}
      <div className="dashboard-card interview-setup-card">
        <h2 className="card-title">⚙️ Interview Setup</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Job Title *</label>
            <input
              type="text"
              placeholder="e.g. Full Stack Developer"
              value={form.jobTitle}
              onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Skills (comma-separated)</label>
            <input
              type="text"
              placeholder="e.g. React, Node.js, Python"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Difficulty</label>
            <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
              <option value="easy">🟢 Easy</option>
              <option value="medium">🟡 Medium</option>
              <option value="hard">🔴 Hard</option>
            </select>
          </div>
          <div className="form-group">
            <label>Questions</label>
            <select value={form.questionCount} onChange={(e) => setForm({ ...form, questionCount: e.target.value })}>
              <option value="3">3 Questions</option>
              <option value="5">5 Questions</option>
              <option value="7">7 Questions</option>
              <option value="10">10 Questions</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mode Selection */}
      <h2 className="section-title-left">Choose Interview Mode</h2>
      <div className="interview-modes-grid">
        {MODES.map((mode) => (
          <div
            key={mode.id}
            className={`interview-mode-card ${selectedMode === mode.id ? 'selected' : ''}`}
            onClick={() => setSelectedMode(mode.id)}
            style={{ '--mode-color': mode.color }}
          >
            <div className="mode-header">
              <span className="mode-icon" style={{ background: mode.gradient }}>{mode.icon}</span>
              <div className="mode-check">{selectedMode === mode.id ? '✓' : ''}</div>
            </div>
            <h3>{mode.title}</h3>
            <p>{mode.description}</p>
            <ul className="mode-features">
              {mode.features.map((f, i) => (
                <li key={i}><span className="feature-dot" style={{ background: mode.color }} /> {f}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Start Button */}
      <div className="interview-start-section">
        <button
          className="btn btn-primary btn-lg interview-start-btn"
          onClick={handleStart}
          disabled={!selectedMode || !form.jobTitle.trim()}
        >
          🚀 Start {selectedMode ? MODES.find(m => m.id === selectedMode)?.title : 'Interview'}
        </button>
      </div>
    </div>
  );
}
