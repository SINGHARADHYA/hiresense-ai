// ─── HireSense AI - App Router ───────────────────────────────
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Jobs from './pages/Jobs';
import CandidateDashboard from './pages/CandidateDashboard';
import ResumeUpload from './pages/ResumeUpload';
import InterviewPrep from './pages/InterviewPrep';
import InterviewSelect from './pages/InterviewSelect';
import TextInterview from './pages/TextInterview';
import MCQInterview from './pages/MCQInterview';
import VideoInterview from './pages/VideoInterview';
import RecruiterDashboard from './pages/RecruiterDashboard';
import PostJob from './pages/PostJob';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <Navbar />
            <main className="main-content">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/jobs" element={<Jobs />} />

                {/* Candidate Routes */}
                <Route path="/candidate/dashboard" element={
                  <ProtectedRoute roles={['CANDIDATE']}><CandidateDashboard /></ProtectedRoute>
                } />
                <Route path="/candidate/resume" element={
                  <ProtectedRoute roles={['CANDIDATE']}><ResumeUpload /></ProtectedRoute>
                } />
                <Route path="/candidate/interviews" element={
                  <ProtectedRoute roles={['CANDIDATE']}><InterviewPrep /></ProtectedRoute>
                } />
                {/* AI Interview Arena */}
                <Route path="/candidate/interview" element={
                  <ProtectedRoute roles={['CANDIDATE']}><InterviewSelect /></ProtectedRoute>
                } />
                <Route path="/candidate/interview/text" element={
                  <ProtectedRoute roles={['CANDIDATE']}><TextInterview /></ProtectedRoute>
                } />
                <Route path="/candidate/interview/mcq" element={
                  <ProtectedRoute roles={['CANDIDATE']}><MCQInterview /></ProtectedRoute>
                } />
                <Route path="/candidate/interview/video" element={
                  <ProtectedRoute roles={['CANDIDATE']}><VideoInterview /></ProtectedRoute>
                } />

                {/* Recruiter Routes */}
                <Route path="/recruiter/dashboard" element={
                  <ProtectedRoute roles={['RECRUITER']}><RecruiterDashboard /></ProtectedRoute>
                } />
                <Route path="/recruiter/post-job" element={
                  <ProtectedRoute roles={['RECRUITER']}><PostJob /></ProtectedRoute>
                } />
              </Routes>
            </main>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
