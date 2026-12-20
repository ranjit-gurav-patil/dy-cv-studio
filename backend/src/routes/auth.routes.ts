import { Router } from 'express';
import passport from 'passport';
import {
  deleteAccount,
  forgotBodySchema,
  forgotPassword,
  login,
  loginBodySchema,
  logout,
  me,
  oauthCallbackSuccess,
  oauthStatus,
  refresh,
  register,
  registerBodySchema,
  resetBodySchema,
  resetPassword,
  verifyEmail,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimit';
import { validateBody } from '../middleware/validate';
import { env } from '../config/env';

const router = Router();

router.post('/register', authLimiter, validateBody(registerBodySchema), register);
router.post('/login', authLimiter, validateBody(loginBodySchema), login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.post('/verify-email', verifyEmail);
router.get('/verify-email', verifyEmail);
router.post('/forgot-password', authLimiter, validateBody(forgotBodySchema), forgotPassword);
router.post('/reset-password', authLimiter, validateBody(resetBodySchema), resetPassword);
router.get('/me', requireAuth, me);
router.delete('/account', requireAuth, deleteAccount);
router.get('/oauth/status', oauthStatus);

// Google OAuth 2.0
router.get('/google', (req, res, next) => {
  if (!env.googleClientId || !env.googleClientSecret) {
    return res.redirect(`${env.clientUrl}/login?error=google_not_configured`);
  }
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })(req, res, next);
});

router.get('/google/callback', (req, res, next) => {
  if (!env.googleClientId || !env.googleClientSecret) {
    return res.redirect(`${env.clientUrl}/login?error=google_not_configured`);
  }
  passport.authenticate('google', { session: false, failureRedirect: `${env.clientUrl}/login?error=google_failed` })(
    req,
    res,
    () => oauthCallbackSuccess(req, res, next)
  );
});

export default router;
