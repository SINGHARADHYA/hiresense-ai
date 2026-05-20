// ─── Stats Card Component ────────────────────────────────────
export function StatsCard({ icon, label, value, color = 'var(--primary)' }) {
  return (
    <div className="stats-card">
      <div className="stats-icon" style={{ background: `${color}20`, color }}>
        {icon}
      </div>
      <div className="stats-info">
        <span className="stats-value">{value}</span>
        <span className="stats-label">{label}</span>
      </div>
    </div>
  );
}

// ─── Job Card Component ──────────────────────────────────────
export function JobCard({ job, onApply, onView, showApply = false }) {
  return (
    <div className="job-card">
      <div className="job-card-header">
        <h3 className="job-title">{job.title}</h3>
        <span className={`job-type badge badge-${job.type?.toLowerCase()}`}>{job.type?.replace('_', ' ')}</span>
      </div>
      <p className="job-company">{job.company}</p>
      <div className="job-meta">
        <span>📍 {job.location}</span>
        {job.salary && <span>💰 {job.salary}</span>}
        {job.experience && <span>📊 {job.experience}</span>}
      </div>
      <p className="job-description">{job.description?.slice(0, 150)}...</p>
      {job.skills?.length > 0 && (
        <div className="job-skills">
          {job.skills.slice(0, 5).map((s) => (
            <span key={s} className="skill-tag">{s}</span>
          ))}
        </div>
      )}
      <div className="job-actions">
        {onView && <button className="btn btn-outline btn-sm" onClick={() => onView(job)}>View Details</button>}
        {showApply && onApply && <button className="btn btn-primary btn-sm" onClick={() => onApply(job)}>Apply Now</button>}
      </div>
    </div>
  );
}

// ─── Score Ring Component ────────────────────────────────────
export function ScoreRing({ score, size = 80, label }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="score-ring-wrapper">
      <svg width={size} height={size} className="score-ring">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border)" strokeWidth="4" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <span className="score-ring-value" style={{ color }}>{Math.round(score)}</span>
      {label && <span className="score-ring-label">{label}</span>}
    </div>
  );
}

// ─── Empty State Component ───────────────────────────────────
export function EmptyState({ icon = '📭', title, message, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}

// ─── Loading Spinner ─────────────────────────────────────────
export function Loader({ text = 'Loading...' }) {
  return (
    <div className="loading-screen">
      <div className="spinner" />
      <p>{text}</p>
    </div>
  );
}
