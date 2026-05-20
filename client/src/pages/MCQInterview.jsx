// ─── MCQ Interview Page ──────────────────────────────────────
// Timed multiple-choice quiz with instant scoring and explanations.
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { interviewService } from '../services/apiServices';
import { useToast } from '../context/ToastContext';
import { Loader, ScoreRing } from '../components/UIComponents';

export default function MCQInterview() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [phase, setPhase] = useState('loading'); // loading | quiz | submitting | results
  const [interviewId, setInterviewId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [timer, setTimer] = useState(0);
  const [showExplanation, setShowExplanation] = useState({});
  const timerRef = useRef(null);

  useEffect(() => {
    const start = async () => {
      try {
        const data = {
          jobTitle: searchParams.get('jobTitle') || 'Software Developer',
          skills: searchParams.get('skills') || '',
          difficulty: searchParams.get('difficulty') || 'medium',
          questionCount: searchParams.get('questionCount') || '10',
        };
        setJobTitle(data.jobTitle);
        const res = await interviewService.startMCQ(data);
        const { interviewId: id, questions: qs } = res.data.data;
        setInterviewId(id);
        setQuestions(qs);
        setPhase('quiz');
        timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
      } catch (err) {
        toast.error('Failed to start MCQ interview.');
        navigate('/candidate/interview');
      }
    };
    start();
    return () => clearInterval(timerRef.current);
  }, []);

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const selectAnswer = (qIndex, optionIndex) => {
    setSelectedAnswers(prev => ({ ...prev, [qIndex]: optionIndex }));
  };

  const handleSubmit = async () => {
    const unanswered = questions.length - Object.keys(selectedAnswers).length;
    if (unanswered > 0) {
      const proceed = window.confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`);
      if (!proceed) return;
    }

    setPhase('submitting');
    clearInterval(timerRef.current);
    try {
      const answers = questions.map((_, i) => selectedAnswers[i] ?? -1);
      const res = await interviewService.submitMCQ({ interviewId, answers });
      setResults(res.data.data);
      setPhase('results');
    } catch (err) {
      toast.error('Failed to submit answers.');
      setPhase('quiz');
    }
  };

  if (phase === 'loading') return <Loader text="Generating MCQ questions..." />;
  if (phase === 'submitting') return <Loader text="Evaluating your answers..." />;

  // ─── Results Phase ─────────────────────────────────────────
  if (phase === 'results' && results) {
    const { correct, total, score, grade, results: qResults } = results;
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>📊 MCQ <span className="gradient-text">Results</span></h1>
          <p>{jobTitle} • {total} Questions • {formatTime(timer)}</p>
        </div>

        <div className="dashboard-card results-hero">
          <div className="results-score-section">
            <ScoreRing score={score} size={140} label="Score" />
            <div className="results-meta">
              <div className="results-grade">{grade}</div>
              <p className="results-summary">
                You got <strong>{correct}</strong> out of <strong>{total}</strong> correct ({score}%)
              </p>
            </div>
          </div>
        </div>

        {/* Question Review */}
        <div className="dashboard-card">
          <h2 className="card-title">📝 Answer Review</h2>
          <div className="questions-list">
            {qResults?.map((r, i) => (
              <div key={i} className={`mcq-review-card ${r.isCorrect ? 'correct' : 'incorrect'}`}>
                <div className="question-header">
                  <span className="question-num">Q{i + 1}</span>
                  <span className={`mcq-result-badge ${r.isCorrect ? 'correct' : 'incorrect'}`}>
                    {r.isCorrect ? '✓ Correct' : '✗ Wrong'}
                  </span>
                </div>
                <p className="question-text">{r.question}</p>
                <div className="mcq-options review">
                  {r.options?.map((opt, oi) => (
                    <div
                      key={oi}
                      className={`mcq-option ${oi === r.correctAnswer ? 'correct' : ''} ${oi === r.selectedAnswer && !r.isCorrect ? 'wrong' : ''}`}
                    >
                      <span className="option-letter">{String.fromCharCode(65 + oi)}</span>
                      <span>{opt.replace(/^[A-D]\)\s*/, '')}</span>
                      {oi === r.correctAnswer && <span className="option-mark">✓</span>}
                      {oi === r.selectedAnswer && !r.isCorrect && <span className="option-mark wrong">✗</span>}
                    </div>
                  ))}
                </div>
                <button className="btn btn-outline btn-sm" onClick={() => setShowExplanation(p => ({ ...p, [i]: !p[i] }))}>
                  {showExplanation[i] ? 'Hide' : 'Show'} Explanation
                </button>
                {showExplanation[i] && (
                  <div className="explanation-box">
                    <p>{r.explanation}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="interview-start-section">
          <button className="btn btn-outline btn-lg" onClick={() => navigate('/candidate/interview')}>
            ← Back to Arena
          </button>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/candidate/interview')}>
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  // ─── Quiz Phase ────────────────────────────────────────────
  const q = questions[currentQ];
  const answeredCount = Object.keys(selectedAnswers).length;
  const progress = (answeredCount / questions.length) * 100;

  return (
    <div className="page-container">
      <div className="interview-topbar">
        <div className="interview-info">
          <h2>📝 {jobTitle}</h2>
          <span className="interview-timer">⏱ {formatTime(timer)}</span>
        </div>
        <div className="interview-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="progress-text">{answeredCount} / {questions.length} answered</span>
        </div>
      </div>

      {/* Question */}
      <div className="interview-question-card mcq">
        <div className="question-header">
          <span className="question-num-lg">Question {currentQ + 1} of {questions.length}</span>
          <span className="badge badge-outline">{q.skill}</span>
        </div>
        <p className="interview-question-text">{q.question}</p>

        <div className="mcq-options">
          {q.options?.map((opt, oi) => (
            <button
              key={oi}
              className={`mcq-option ${selectedAnswers[currentQ] === oi ? 'selected' : ''}`}
              onClick={() => selectAnswer(currentQ, oi)}
            >
              <span className="option-letter">{String.fromCharCode(65 + oi)}</span>
              <span>{opt.replace(/^[A-D]\)\s*/, '')}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="mcq-nav">
        <button className="btn btn-outline" disabled={currentQ === 0} onClick={() => setCurrentQ(currentQ - 1)}>
          ← Previous
        </button>
        {currentQ < questions.length - 1 ? (
          <button className="btn btn-primary" onClick={() => setCurrentQ(currentQ + 1)}>
            Next →
          </button>
        ) : (
          <button className="btn btn-primary" onClick={handleSubmit}>
            ✨ Submit All Answers
          </button>
        )}
      </div>

      {/* Question Nav Dots */}
      <div className="question-nav">
        {questions.map((_, i) => (
          <button
            key={i}
            className={`q-dot ${i === currentQ ? 'active' : ''} ${selectedAnswers[i] !== undefined ? 'done' : ''}`}
            onClick={() => setCurrentQ(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
