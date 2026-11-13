import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';

// Ensure environment variables are loaded regardless of import order
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:
          process.env.GOOGLE_CALLBACK_URL ||
          'http://localhost:5000/api/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // 1. Validate email existence
          const primaryEmailObj =
            profile.emails && profile.emails.length > 0 ? profile.emails[0] : null;

          if (!primaryEmailObj || !primaryEmailObj.value) {
            return done(
              new Error('Google account has no associated email address'),
              null
            );
          }

          // 2. Validate email verification status
          const isEmailVerified =
            primaryEmailObj.verified === true ||
            primaryEmailObj.verified === 'true' ||
            Boolean(profile._json && profile._json.email_verified);

          if (!isEmailVerified) {
            return done(
              new Error('Google email address is not verified'),
              null
            );
          }

          const email = primaryEmailObj.value.toLowerCase().trim();
          const googleId = profile.id;
          const avatar =
            profile.photos && profile.photos.length > 0
              ? profile.photos[0].value
              : '';
          const name = profile.displayName || email.split('@')[0];

          // 3. Find user by googleId
          let user = await User.findOne({ googleId });
          if (user) {
            return done(null, user);
          }

          // 4. Find user by email to link accounts (safe because email is verified by Google)
          user = await User.findOne({ email });
          if (user) {
            user.googleId = googleId;
            if (!user.avatar && avatar) {
              user.avatar = avatar;
            }
            await user.save();
            return done(null, user);
          }

          // 5. Create new user without password (password is optional for OAuth users)
          user = await User.create({
            name,
            email,
            googleId,
            avatar,
          });

          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
}

export default passport;

