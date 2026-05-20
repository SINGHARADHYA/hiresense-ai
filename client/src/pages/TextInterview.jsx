// ─── Text Interview Page ─────────────────────────────────────
// Interactive text-based AI interview with real-time evaluation.
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { interviewService } from '../services/apiServices';
import { useToast } from '../context/ToastContext';
import { Loader, ScoreRing } from '../components/UIComponents';

export default function TextInterview() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const answerRef = useRef(null);

  const [phase, setPhase] = useState('loading'); // loading | interview | evaluating | results
  const [interviewId, setInterviewId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answer, setAnswer] = useState('');
  const [evaluations, setEvaluations] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [assessment, setAssessment] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);

  // Start interview on mount
  useEffect(() => {
    const startInterview = async () => {
      try {
        const data = {
          jobTitle: searchParams.get('jobTitle') || 'Software Developer',
          skills: searchParams.get('skills') || '',
          difficulty: searchParams.get('difficulty') || 'medium',
          questionCount: searchParams.get('questionCount') || '5',
        };
        setJobTitle(data.jobTitle);
        const res = await interviewService.startText(data);
        const { interviewId: id, questions: qs } = res.data.data;
        setInterviewId(id);
        setQuestions(qs);
        setPhase('interview');
        startTimer();
      } catch (err) {
        toast.error('Failed to start interview. Please try again.');
        navigate('/candidate/interview');
      }
    };
    startInterview();
    return () => clearInterval(timerRef.current);
  }, []);

  const startTimer = () => {
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  // Submit answer for current question
  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      toast.warning('Please type your answer.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await interviewService.submitAnswer({
        interviewId,
        questionIndex: currentQ,
        question: questions[currentQ].question,
        answer: answer.trim(),
      });
      const evaluation = res.data.data.evaluation;
      setEvaluations(prev => [...prev, evaluation]);
      setAnswers(prev => [...prev, answer.trim()]);
      setAnswer('');
      toast.success(`Score: ${evaluation.score}/10 — ${evaluation.rating}`);
    } catch (err) {
      toast.error('Failed to evaluate answer.');
    } finally {
      setSubmitting(false);
    }
  };

  // Move to next question
  const nextQuestion = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setTimeout(() => answerRef.current?.focus(), 100);
    }
  };

  // Complete interview
  const handleComplete = async () => {
    setPhase('evaluating');
    clearInterval(timerRef.current);
    try {
      const res = await interviewService.completeText({ interviewId });
      setAssessment(res.data.data.assessment);
      setPhase('results');
    } catch (err) {
      toast.error('Failed to generate assessment.');
      setPhase('interview');
    }
  };

  if (phase === 'loading') {
    return <Loader text="AI is preparing your interview questions..." />;
  }

  if (phase === 'evaluating') {
    return (
      <div className="page-container">
        <div className="loading-screen">
          <div className="spinner" />
          <h2>🤖 AI is analyzing your performance...</h2>
          <p style={{ color: 'var(--text2)' }}>Generating comprehensive assessment report</p>
        </div>
      </div>
    );
  }

  if (phase === 'results') {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>📊 Interview <span className="gradient-text">Results</span></h1>
          <p>{jobTitle} • {questions.length} Questions • {formatTime(timer)}</p>
        </div>

        {assessment && (
          <>
            {/* Overall Score */}
            <div className="dashboard-card results-hero">
              <div className="results-score-section">
                <ScoreRing score={assessment.overallScore} size={140} label="Overall Score" />
                <div className="results-meta">
                  <div className="results-grade">{assessment.grade}</div>
                  <div className={`results-readiness ${assessment.readinessLevel?.includes('Ready') ? 'ready' : 'practice'}`}>
                    {assessment.readinessLevel}
                  </div>
                  <p className="results-summary">{assessment.summary}</p>
                </div>
              </div>
            </div>

            {/* Strengths & Improvements */}
            <div className="dashboard-grid">
              <div className="dashboard-card">
                <h2 className="card-title">💪 Top Strengths</h2>
                <ul className="results-list strengths">
                  {assessment.topStrengths?.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div className="dashboard-card">
                <h2 className="card-title">📈 Areas to Improve</h2>
                <ul className="results-list improvements">
                  {assessment.areasToImprove?.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            </div>

            {/* Recommendation */}
            <div className="dashboard-card">
              <h2 className="card-title">🎯 Recommendation</h2>
              <p style={{ color: 'var(--text2)', lineHeight: 1.7 }}>{assessment.recommendation}</p>
            </div>
          </>
        )}

        {/* Question-by-Question Review */}
        <div className="dashboard-card">
          <h2 className="card-title">📝 Question-by-Question Review</h2>
          <div className="questions-list">
            {questions.map((q, i) => (
              <div key={i} className="question-review-card">
                <div className="question-header">
                  <span className="question-num">Q{i + 1}</span>
                  <span className={`badge badge-${q.difficulty}`}>{q.difficulty}</span>
                  <span className="badge badge-outline">{q.type}</span>
                  {evaluations[i] && (
                    <span className={`score-badge ${evaluations[i].score >= 7 ? 'good' : evaluations[i].score >= 5 ? 'avg' : 'low'}`}>
                      {evaluations[i].score}/10
                    </span>
                  )}
                </div>
                <p className="question-text">{q.question}</p>
                {answers[i] && (
                  <div className="answer-block">
                    <strong>Your Answer:</strong>
                    <p>{answers[i]}</p>
                  </div>
                )}
                {evaluations[i] && (
                  <div className="feedback-block">
                    <strong>AI Feedback:</strong>
                    <p>{evaluations[i].feedback}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="interview-start-section">
          <button className="btn btn-outline btn-lg" onClick={() => navigate('/candidate/interview')}>
            ← Back to Interview Arena
          </button>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/candidate/interview')}>
            🔄 Try Another Interview
          </button>
        </div>
      </div>
    );
  }

  // ─── Interview Phase ─────────────────────────────────────
  const currentQuestion = questions[currentQ];
  const hasEvaluated = evaluations.length > currentQ;
  const allAnswered = evaluations.length >= questions.length;
  const progress = ((evaluations.length) / questions.length) * 100;

  return (
    <div className="page-container">
      {/* Header Bar */}
      <div className="interview-topbar">
        <div className="interview-info">
          <h2>💬 {jobTitle}</h2>
          <span className="interview-timer">⏱ {formatTime(timer)}</span>
        </div>
        <div className="interview-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="progress-text">{evaluations.length} / {questions.length}</span>
        </div>
      </div>

      {/* Question Card */}
      <div className="interview-question-card">
        <div className="question-header">
          <span className="question-num-lg">Question {currentQ + 1}</span>
          <div className="question-badges">
            <span className={`badge badge-${currentQuestion.difficulty}`}>{currentQuestion.difficulty}</span>
            <span className="badge badge-outline">{currentQuestion.type}</span>
            <span className="badge badge-outline">{currentQuestion.skill}</span>
          </div>
        </div>
        <p className="interview-question-text">{currentQuestion.question}</p>
      </div>

      {/* Answer Area */}
      {!hasEvaluated ? (
        <div className="interview-answer-section">
          <textarea
            ref={answerRef}
            className="interview-textarea"
            placeholder="Type your answer here... Be detailed and specific."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={6}
            disabled={submitting}
            autoFocus
          />
          <div className="interview-actions">
            <span className="char-count">{answer.length} characters</span>
            <button
              className="btn btn-primary btn-lg"
              onClick={handleSubmitAnswer}
              disabled={submitting || !answer.trim()}
            >
              {submitting ? <><span className="spinner-sm" /> Evaluating...</> : '📤 Submit Answer'}
            </button>
          </div>
        </div>
      ) : (
        /* Evaluation Display */
        <div className="evaluation-card">
          <div className="eval-header">
            <div className={`eval-score ${evaluations[currentQ].score >= 7 ? 'good' : evaluations[currentQ].score >= 5 ? 'avg' : 'low'}`}>
              {evaluations[currentQ].score}/10
            </div>
            <span className={`eval-rating ${evaluations[currentQ].rating?.toLowerCase().replace(' ', '-')}`}>
              {evaluations[currentQ].rating}
            </span>
          </div>
          <p className="eval-feedback">{evaluations[currentQ].feedback}</p>
          <div className="eval-details">
            <div className="eval-col">
              <h4>✅ Strengths</h4>
              <ul>{evaluations[currentQ].strengths?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div className="eval-col">
              <h4>📈 Improvements</h4>
              <ul>{evaluations[currentQ].improvements?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          </div>
          <div className="interview-actions">
            {currentQ < questions.length - 1 ? (
              <button className="btn btn-primary btn-lg" onClick={nextQuestion}>
                Next Question →
              </button>
            ) : null}
            {allAnswered && (
              <button className="btn btn-primary btn-lg" onClick={handleComplete}>
                ✨ Get Final Assessment
              </button>
            )}
          </div>
        </div>
      )}

      {/* Question Navigator */}
      <div className="question-nav">
        {questions.map((_, i) => (
          <button
            key={i}
            className={`q-dot ${i === currentQ ? 'active' : ''} ${evaluations[i] ? 'done' : ''}`}
            onClick={() => { if (evaluations[i] || i === evaluations.length) setCurrentQ(i); }}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
