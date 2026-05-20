// ─── Video Interview Page ────────────────────────────────────
// Live webcam interview with speech-to-text recognition.
// Uses Web Speech API for real-time transcription.
import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { interviewService } from '../services/apiServices';
import { useToast } from '../context/ToastContext';
import { Loader, ScoreRing } from '../components/UIComponents';

export default function VideoInterview() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  // Refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);

  // State
  const [phase, setPhase] = useState('setup'); // setup | interview | evaluating | results
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [interviewId, setInterviewId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [editedAnswer, setEditedAnswer] = useState('');
  const [evaluations, setEvaluations] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [assessment, setAssessment] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [timer, setTimer] = useState(0);
  const [speechSupported, setSpeechSupported] = useState(true);

  // ─── Initialize Camera ─────────────────────────────────────
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraReady(true);
      setCameraError('');
    } catch (err) {
      console.error('Camera error:', err);
      setCameraError('Camera access denied. You can still type your answers manually.');
      setCameraReady(false);
    }
  }, []);

  // ─── Initialize Speech Recognition ─────────────────────────
  const initSpeechRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let final = '';
      let interim = '';
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + ' ';
        } else {
          interim += result[0].transcript;
        }
      }
      setTranscript(final + interim);
      setEditedAnswer(final + interim);
    };

    recognition.onerror = (event) => {
      if (event.error !== 'no-speech') {
        console.error('Speech recognition error:', event.error);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  // ─── Setup Phase ───────────────────────────────────────────
  useEffect(() => {
    startCamera();
    initSpeechRecognition();
    return () => {
      stopCamera();
      stopListening();
      clearInterval(timerRef.current);
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      try {
        setTranscript('');
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error('Speech start error:', e);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // ─── Begin Interview ───────────────────────────────────────
  const beginInterview = async () => {
    try {
      const data = {
        jobTitle: searchParams.get('jobTitle') || 'Software Developer',
        skills: searchParams.get('skills') || '',
        difficulty: searchParams.get('difficulty') || 'medium',
        questionCount: searchParams.get('questionCount') || '5',
      };
      setJobTitle(data.jobTitle);
      setPhase('loading');
      const res = await interviewService.startVideo(data);
      const { interviewId: id, questions: qs } = res.data.data;
      setInterviewId(id);
      setQuestions(qs);
      setPhase('interview');
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    } catch (err) {
      toast.error('Failed to start video interview.');
      navigate('/candidate/interview');
    }
  };

  // ─── Submit Answer ─────────────────────────────────────────
  const handleSubmitAnswer = async () => {
    const answerText = editedAnswer.trim();
    if (!answerText) {
      toast.warning('Please provide an answer (speak or type).');
      return;
    }
    stopListening();
    setSubmitting(true);
    try {
      const res = await interviewService.submitVideoAnswer({
        interviewId,
        questionIndex: currentQ,
        question: questions[currentQ].question,
        answer: answerText,
      });
      const evaluation = res.data.data.evaluation;
      setEvaluations(prev => [...prev, evaluation]);
      setAnswers(prev => [...prev, answerText]);
      setTranscript('');
      setEditedAnswer('');
      toast.success(`Score: ${evaluation.score}/10`);
    } catch (err) {
      toast.error('Failed to evaluate answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const nextQuestion = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setTranscript('');
      setEditedAnswer('');
    }
  };

  const handleComplete = async () => {
    setPhase('evaluating');
    clearInterval(timerRef.current);
    stopCamera();
    stopListening();
    try {
      const res = await interviewService.completeVideo({ interviewId });
      setAssessment(res.data.data.assessment);
      setPhase('results');
    } catch (err) {
      toast.error('Failed to generate assessment.');
      setPhase('interview');
    }
  };

  // ─── Setup Phase Render ────────────────────────────────────
  if (phase === 'setup') {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>🎥 Video Interview <span className="gradient-text">Setup</span></h1>
          <p>Check your camera and microphone before starting</p>
        </div>

        <div className="video-setup-grid">
          <div className="dashboard-card video-preview-card">
            <h2 className="card-title">📹 Camera Preview</h2>
            <div className="video-container">
              <video ref={videoRef} autoPlay muted playsInline className="video-feed" />
              {!cameraReady && !cameraError && (
                <div className="video-overlay">
                  <div className="spinner" />
                  <p>Starting camera...</p>
                </div>
              )}
              {cameraError && (
                <div className="video-overlay error">
                  <span>📷</span>
                  <p>{cameraError}</p>
                </div>
              )}
            </div>
            <div className="video-status">
              <div className={`status-dot ${cameraReady ? 'active' : ''}`} />
              <span>{cameraReady ? 'Camera ready' : 'Camera not available'}</span>
            </div>
          </div>

          <div className="dashboard-card">
            <h2 className="card-title">📋 Interview Details</h2>
            <div className="setup-details">
              <div className="detail-item">
                <span className="detail-label">Role</span>
                <span className="detail-value">{searchParams.get('jobTitle') || 'Software Developer'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Difficulty</span>
                <span className={`badge badge-${searchParams.get('difficulty') || 'medium'}`}>
                  {searchParams.get('difficulty') || 'medium'}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Questions</span>
                <span className="detail-value">{searchParams.get('questionCount') || '5'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Speech Recognition</span>
                <span className={`detail-value ${speechSupported ? 'success' : 'warning'}`}>
                  {speechSupported ? '✓ Supported' : '⚠ Not supported (type answers)'}
                </span>
              </div>
            </div>

            <div className="setup-tips">
              <h3>💡 Tips</h3>
              <ul>
                <li>Ensure good lighting on your face</li>
                <li>Speak clearly towards the microphone</li>
                <li>You can edit transcribed text before submitting</li>
                <li>Look at the camera as if you're in a real interview</li>
              </ul>
            </div>

            <button className="btn btn-primary btn-lg btn-full" onClick={beginInterview}>
              🎬 Start Video Interview
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'loading') return <Loader text="Preparing video interview questions..." />;

  if (phase === 'evaluating') {
    return (
      <div className="page-container">
        <div className="loading-screen">
          <div className="spinner" />
          <h2>🤖 Generating your assessment...</h2>
          <p style={{ color: 'var(--text2)' }}>Analyzing your video interview performance</p>
        </div>
      </div>
    );
  }

  // ─── Results Phase ─────────────────────────────────────────
  if (phase === 'results') {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>📊 Video Interview <span className="gradient-text">Results</span></h1>
          <p>{jobTitle} • {questions.length} Questions • {formatTime(timer)}</p>
        </div>

        {assessment && (
          <>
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

            <div className="dashboard-card">
              <h2 className="card-title">🎯 Recommendation</h2>
              <p style={{ color: 'var(--text2)', lineHeight: 1.7 }}>{assessment.recommendation}</p>
            </div>
          </>
        )}

        <div className="dashboard-card">
          <h2 className="card-title">📝 Question Review</h2>
          <div className="questions-list">
            {questions.map((q, i) => (
              <div key={i} className="question-review-card">
                <div className="question-header">
                  <span className="question-num">Q{i + 1}</span>
                  {evaluations[i] && (
                    <span className={`score-badge ${evaluations[i].score >= 7 ? 'good' : evaluations[i].score >= 5 ? 'avg' : 'low'}`}>
                      {evaluations[i].score}/10
                    </span>
                  )}
                </div>
                <p className="question-text">{q.question}</p>
                {answers[i] && <div className="answer-block"><strong>Your Answer:</strong><p>{answers[i]}</p></div>}
                {evaluations[i] && <div className="feedback-block"><strong>AI Feedback:</strong><p>{evaluations[i].feedback}</p></div>}
              </div>
            ))}
          </div>
        </div>

        <div className="interview-start-section">
          <button className="btn btn-outline btn-lg" onClick={() => navigate('/candidate/interview')}>← Back</button>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/candidate/interview')}>🔄 Try Again</button>
        </div>
      </div>
    );
  }

  // ─── Interview Phase ───────────────────────────────────────
  const currentQuestion = questions[currentQ];
  const hasEvaluated = evaluations.length > currentQ;
  const allAnswered = evaluations.length >= questions.length;
  const progress = ((evaluations.length) / questions.length) * 100;

  return (
    <div className="page-container">
      <div className="interview-topbar">
        <div className="interview-info">
          <h2>🎥 {jobTitle}</h2>
          <span className="interview-timer">⏱ {formatTime(timer)}</span>
        </div>
        <div className="interview-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="progress-text">{evaluations.length} / {questions.length}</span>
        </div>
      </div>

      {/* Video + Question Layout */}
      <div className="video-interview-grid">
        {/* Camera Feed */}
        <div className="video-feed-container">
          <video ref={videoRef} autoPlay muted playsInline className="video-feed live" />
          <div className="video-live-badge">
            <div className="live-dot" />
            LIVE
          </div>
          {isListening && (
            <div className="listening-indicator">
              <div className="pulse-ring" />
              <span>🎙 Listening...</span>
            </div>
          )}
        </div>

        {/* Question + Answer */}
        <div className="video-qa-section">
          <div className="interview-question-card compact">
            <div className="question-header">
              <span className="question-num-lg">Q{currentQ + 1}/{questions.length}</span>
              <span className="badge badge-outline">{currentQuestion?.type}</span>
            </div>
            <p className="interview-question-text">{currentQuestion?.question}</p>
          </div>

          {!hasEvaluated ? (
            <div className="video-answer-section">
              {/* Speech Controls */}
              <div className="speech-controls">
                {speechSupported ? (
                  <button
                    className={`btn ${isListening ? 'btn-danger' : 'btn-primary'} speech-btn`}
                    onClick={isListening ? stopListening : startListening}
                  >
                    {isListening ? '⏹ Stop Recording' : '🎤 Start Speaking'}
                  </button>
                ) : (
                  <span className="speech-unsupported">⚠ Speech not supported — type your answer below</span>
                )}
              </div>

              {/* Editable Transcript */}
              <textarea
                className="interview-textarea"
                placeholder={speechSupported ? "Your speech will appear here... You can also type or edit." : "Type your answer here..."}
                value={editedAnswer}
                onChange={(e) => setEditedAnswer(e.target.value)}
                rows={5}
                disabled={submitting}
              />

              <div className="interview-actions">
                <span className="char-count">{editedAnswer.length} chars</span>
                <button
                  className="btn btn-primary"
                  onClick={handleSubmitAnswer}
                  disabled={submitting || !editedAnswer.trim()}
                >
                  {submitting ? <><span className="spinner-sm" /> Evaluating...</> : '📤 Submit Answer'}
                </button>
              </div>
            </div>
          ) : (
            <div className="evaluation-card compact">
              <div className="eval-header">
                <div className={`eval-score ${evaluations[currentQ]?.score >= 7 ? 'good' : evaluations[currentQ]?.score >= 5 ? 'avg' : 'low'}`}>
                  {evaluations[currentQ]?.score}/10
                </div>
                <span className="eval-rating">{evaluations[currentQ]?.rating}</span>
              </div>
              <p className="eval-feedback">{evaluations[currentQ]?.feedback}</p>
              <div className="interview-actions">
                {currentQ < questions.length - 1 ? (
                  <button className="btn btn-primary" onClick={nextQuestion}>Next Question →</button>
                ) : null}
                {allAnswered && (
                  <button className="btn btn-primary" onClick={handleComplete}>✨ Get Assessment</button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Question dots */}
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
