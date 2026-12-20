import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { env } from './env';
import { User } from '../models/User';
import { UserProfile } from '../models/UserProfile';
import { logger } from '../utils/logger';

export function configurePassport() {
  if (env.googleClientId && env.googleClientSecret) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: env.googleClientId,
          clientSecret: env.googleClientSecret,
          callbackURL: env.googleCallbackUrl,
          scope: ['profile', 'email'],
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value?.toLowerCase();
            if (!email) return done(new Error('Google account did not provide an email address.'));

            const firstName = profile.name?.givenName || profile.displayName?.split(' ')[0] || 'User';
            const lastName = profile.name?.familyName || profile.displayName?.split(' ').slice(1).join(' ') || '';
            const photo = profile.photos?.[0]?.value || '';

            let user = await User.findOne({ $or: [{ googleId: profile.id }, { email }] });
            if (!user) {
              user = await User.create({
                firstName,
                lastName: lastName || firstName,
                email,
                avatar: photo,
                googleId: profile.id,
                emailVerified: true,
                authProviders: ['google'],
                acceptedTermsAt: new Date(),
                lastLoginAt: new Date(),
              });
              await UserProfile.create({
                userId: user._id,
                personalInfo: {
                  firstName,
                  lastName,
                  email,
                  profilePhoto: photo,
                  otherSocials: [],
                  hiddenFields: [],
                },
                importedPendingReview: {
                  source: 'google',
                  firstName,
                  lastName,
                  email,
                  profilePhoto: photo,
                },
              });
            } else {
              // Never overwrite existing profile information without consent!
              if (!user.googleId) user.googleId = profile.id;
              if (!user.authProviders.includes('google')) user.authProviders.push('google');
              user.emailVerified = true;
              user.lastLoginAt = new Date();
              await user.save();

              // Store imported suggestion for user review without overwriting
              await UserProfile.findOneAndUpdate(
                { userId: user._id },
                {
                  $set: {
                    importedPendingReview: {
                      source: 'google',
                      firstName,
                      lastName,
                      email,
                      profilePhoto: photo,
                    },
                  },
                },
                { upsert: true }
              );
            }
            return done(null, user);
          } catch (err) {
            return done(err as Error);
          }
        }
      )
    );
    logger.info('Google OAuth 2.0 strategy registered.');
  } else {
    logger.info('Google OAuth credentials not configured (set GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET to enable).');
  }
}
