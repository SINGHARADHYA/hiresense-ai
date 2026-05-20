// ─── Interview Routes ────────────────────────────────────────
import { Router } from 'express';
import {
  startTextInterview,
  submitAnswer,
  completeInterview,
  startMCQInterview,
  submitMCQAnswers,
  startVideoInterview,
  getInterviewById,
  getAllInterviews,
} from '../controllers/interviewController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Text Interview
router.post('/text/start', authenticate, startTextInterview);
router.post('/text/answer', authenticate, submitAnswer);
router.post('/text/complete', authenticate, completeInterview);

// MCQ Interview
router.post('/mcq/start', authenticate, startMCQInterview);
router.post('/mcq/submit', authenticate, submitMCQAnswers);

// Video Interview
router.post('/video/start', authenticate, startVideoInterview);
// Video uses same answer/complete endpoints as text
router.post('/video/answer', authenticate, submitAnswer);
router.post('/video/complete', authenticate, completeInterview);

// General
router.get('/history', authenticate, getAllInterviews);
router.get('/:id', authenticate, getInterviewById);

export default router;
