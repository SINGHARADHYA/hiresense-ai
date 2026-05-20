// ─── Resume Routes ───────────────────────────────────────────
import { Router } from 'express';
import { uploadResume, getMyResumes, getResume, deleteResume } from '../controllers/resumeController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = Router();

// All routes require authentication
router.post('/upload', authenticate, authorize('CANDIDATE'), upload.single('resume'), uploadResume);
router.get('/', authenticate, getMyResumes);
router.get('/:id', authenticate, getResume);
router.delete('/:id', authenticate, authorize('CANDIDATE'), deleteResume);

export default router;
