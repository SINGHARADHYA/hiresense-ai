// ─── Auth Routes ─────────────────────────────────────────────
import { Router } from 'express';
import { register, login, getProfile, updateProfile } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { validateRequired, validateEmail, validatePassword } from '../middleware/validate.js';

const router = Router();

// Public routes
router.post('/register', validateRequired('name', 'email', 'password'), validateEmail, validatePassword, register);
router.post('/login', validateRequired('email', 'password'), validateEmail, login);

// Protected routes
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);

export default router;
