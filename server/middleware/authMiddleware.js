import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Validate a Google OAuth 2.0 Access Token against Google's official userinfo endpoint.
 * Satisfies TP3 Section 8 requirement for testing protected APIs with provider access tokens.
 *
 * @param {string} token - Google OAuth 2.0 access token
 * @returns {Promise<Object|null>} - Authenticated User document or null if invalid
 */
const verifyGoogleAccessToken = async (token) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return null;
    }

    const profile = await response.json();

    // Verify required identity and verified email
    if (!profile.sub || !profile.email) {
      return null;
    }

    const isVerified =
      profile.email_verified === true ||
      profile.email_verified === 'true';

    if (!isVerified) {
      return null;
    }

    const email = profile.email.toLowerCase().trim();
    const googleId = profile.sub;

    // 1. Find user by googleId
    let user = await User.findOne({ googleId });
    if (user) {
      return user;
    }

    // 2. Find user by email to link accounts (safe because email is verified by Google)
    user = await User.findOne({ email });
    if (user) {
      user.googleId = googleId;
      if (!user.avatar && profile.picture) {
        user.avatar = profile.picture;
      }
      await user.save();
      return user;
    }

    // 3. Create new user for OAuth identity
    user = await User.create({
      name: profile.name || email.split('@')[0],
      email,
      googleId,
      avatar: profile.picture || '',
    });

    return user;
  } catch (error) {
    return null;
  }
};

/**
 * Authentication Middleware
 * Protects private routes by validating incoming tokens.
 * Supports both:
 * 1. Application-issued JWTs (signed with JWT_SECRET)
 * 2. Google OAuth 2.0 Access Tokens (validated via Google userinfo endpoint)
 */
export const protect = async (req, res, next) => {
  let token;

  // 1. Check for Authorization header starting with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // 2. Extract token string after 'Bearer '
    const parts = req.headers.authorization.split(' ');
    if (parts.length !== 2 || !parts[1]) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, malformed token header',
      });
    }

    token = parts[1].trim();

    // 3. Attempt validation as Application JWT first
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized, user no longer exists',
        });
      }

      req.user = user;
      req.authMethod = 'jwt';
      return next();
    } catch (jwtError) {
      // If token is an expired application JWT, reject directly
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Not authorized, token invalid or expired',
        });
      }

      // 4. Attempt validation as Google OAuth 2.0 Access Token
      const googleUser = await verifyGoogleAccessToken(token);
      if (googleUser) {
        req.user = googleUser;
        req.authMethod = 'google_oauth';
        return next();
      }

      // 5. If both validations failed, return 401
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token invalid or expired',
      });
    }
  }

  // If no authorization header or not starting with Bearer
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
    });
  }
};

/**
 * Admin Authorization Middleware
 * Verifies that the authenticated user possesses administrator privileges.
 * Directly inspects the fresh user document retrieved from MongoDB by protect middleware.
 */
export const requireAdmin = (req, res, next) => {
  // 1. Guard against unauthenticated sessions
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no active user session found',
    });
  }

  // 2. Treat missing, undefined, or empty role values strictly as 'customer'
  const userRole = req.user.role || 'customer';

  // 3. Deny access if user is not an administrator
  if (userRole !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Administrator privileges required',
    });
  }

  next();
};
