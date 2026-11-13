import express from 'express';
import passport from 'passport';
import {
  registerUser,
  loginUser,
  googleCallback,
  getMe,
} from '../controllers/authController.js';
import { loginLimiter } from '../middleware/rateLimiter.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Local authentication endpoints
router.post('/register', registerUser);
router.post('/login', loginLimiter, loginUser);

// Google OAuth 2.0 endpoints
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
  })
);

router.get(
  '/google/callback',
  (req, res, next) => {
    passport.authenticate('google', { session: false }, (err, user, info) => {
      if (err) {
        return res.status(401).json({
          success: false,
          message: err.message || 'Google authentication failed',
        });
      }
      if (!user) {
        return res.status(401).json({
          success: false,
          message: info?.message || 'Google authentication failed or was cancelled',
        });
      }
      req.user = user;
      next();
    })(req, res, next);
  },
  googleCallback
);

// Current authenticated user profile (protected by JWT or Google Access Token)
router.get('/me', protect, getMe);

export default router;
