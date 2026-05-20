// ─── JWT Token Helpers ───────────────────────────────────────
// Generates and verifies JWT tokens for authentication.

import jwt from 'jsonwebtoken';
import config from '../config/env.js';

// Generate JWT token for a user
export function generateToken(userId, role) {
  return jwt.sign(
    { userId, role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

// Verify JWT token
export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}

export default { generateToken, verifyToken };
