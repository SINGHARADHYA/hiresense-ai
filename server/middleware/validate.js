// ─── Request Validation Middleware ───────────────────────────
// Simple validation helpers for API request bodies.

// Validate required fields exist in request body
export const validateRequired = (...fields) => {
  return (req, res, next) => {
    const missing = fields.filter((field) => {
      const value = req.body[field];
      return value === undefined || value === null || value === '';
    });

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(', ')}`,
      });
    }
    next();
  };
};

// Validate email format
export const validateEmail = (req, res, next) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (req.body.email && !emailRegex.test(req.body.email)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid email format.',
    });
  }
  next();
};

// Validate password strength
export const validatePassword = (req, res, next) => {
  if (req.body.password && req.body.password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.',
    });
  }
  next();
};
