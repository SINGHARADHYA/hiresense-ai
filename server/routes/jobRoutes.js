// ─── Job Routes ──────────────────────────────────────────────
import { Router } from 'express';
import { createJob, getAllJobs, getJob, updateJob, deleteJob, getMyJobs } from '../controllers/jobController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Recruiter (must be before /:id to avoid catch-all)
router.get('/recruiter/my-jobs', authenticate, authorize('RECRUITER'), getMyJobs);

// Public
router.get('/', getAllJobs);
router.get('/:id', getJob);

// Recruiter only
router.post('/', authenticate, authorize('RECRUITER'), createJob);
router.put('/:id', authenticate, authorize('RECRUITER'), updateJob);
router.delete('/:id', authenticate, authorize('RECRUITER'), deleteJob);

export default router;
