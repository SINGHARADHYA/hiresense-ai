// ─── Application Routes ──────────────────────────────────────
import { Router } from 'express';
import { applyForJob, getMyApplications, getJobApplicants, updateApplicationStatus, getDashboardStats } from '../controllers/applicationController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticate, authorize('CANDIDATE'), applyForJob);
router.get('/my-applications', authenticate, authorize('CANDIDATE'), getMyApplications);
router.get('/job/:jobId', authenticate, authorize('RECRUITER'), getJobApplicants);
router.put('/:id/status', authenticate, authorize('RECRUITER'), updateApplicationStatus);
router.get('/dashboard-stats', authenticate, authorize('RECRUITER'), getDashboardStats);

export default router;
