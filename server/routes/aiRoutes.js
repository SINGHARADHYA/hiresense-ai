// ─── AI Routes ───────────────────────────────────────────────
import { Router } from 'express';
import { getInterviewQuestions, getMyInterviews, reAnalyzeResume, getJobRecommendations } from '../controllers/aiController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.post('/interview-questions', authenticate, getInterviewQuestions);
router.get('/my-interviews', authenticate, getMyInterviews);
router.post('/re-analyze/:resumeId', authenticate, authorize('CANDIDATE'), reAnalyzeResume);
router.get('/recommendations', authenticate, authorize('CANDIDATE'), getJobRecommendations);

export default router;
