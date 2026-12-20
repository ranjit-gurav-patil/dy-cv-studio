import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { User } from '../models/User';
import { UserProfile } from '../models/UserProfile';
import { Resume } from '../models/Resume';
import { ResumeVersion } from '../models/ResumeVersion';
import { CustomTheme } from '../models/CustomTheme';
import { DownloadHistory } from '../models/DownloadHistory';
import { UserFavorite } from '../models/UserFavorite';
import { env } from '../config/env';
import { AppError, asyncHandler } from '../utils/errors';
import { hashToken, randomToken } from '../utils/crypto';
import {
  clearAuthCookies,
  generateRefreshToken,
  setAuthCookies,
  signAccessToken,
} from '../services/token.service';
import { sendMail } from '../services/email.service';
import { recordAudit } from '../services/audit.service';
import type { AuthRequest } from '../middleware/auth';

export const registerBodySchema = z
  .object({
    firstName: z.string().trim().min(1, 'First name is required').max(80),
    middleName: z.string().trim().max(80).optional().default(''),
    lastName: z.string().trim().min(1, 'Last name is required').max(80),
    email: z.string().trim().email('Valid email is required'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must include an uppercase letter')
      .regex(/[0-9]/, 'Password must include a number'),
    confirmPassword: z.string(),
    mobile: z.string().trim().max(30).optional().default(''),
    country: z.string().trim().max(80).optional().default(''),
    acceptTerms: z.boolean().refine((v) => v === true, 'You must accept Terms & Privacy Policy'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginBodySchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const forgotBodySchema = z.object({
  email: z.string().trim().email(),
});

export const resetBodySchema = z
  .object({
    token: z.string().min(1),
    password: z
      .string()
      .min(8)
      .regex(/[A-Z]/)
      .regex(/[0-9]/),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

function serializeUser(u: any) {
  return {
    id: String(u._id),
    firstName: u.firstName,
    middleName: u.middleName || '',
    lastName: u.lastName,
    email: u.email,
    mobile: u.mobile || '',
    country: u.country || '',
    avatar: u.avatar || '',
    role: u.role,
    status: u.status,
    emailVerified: !!u.emailVerified,
    authProviders: u.authProviders || ['local'],
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
  };
}

async function issueSession(user: any, req: Request, res: Response, provider: 'local' | 'google' | 'linkedin' = 'local') {
  const accessToken = signAccessToken({ sub: String(user._id), email: user.email, role: user.role });
  const refresh = generateRefreshToken();

  await User.findByIdAndUpdate(user._id, {
    $push: {
      sessions: {
        $each: [
          {
            tokenHash: refresh.hash,
            userAgent: req.headers['user-agent']?.slice(0, 200),
            ip: req.ip,
            createdAt: new Date(),
            lastUsedAt: new Date(),
            expiresAt: refresh.expiresAt,
          },
        ],
        $slice: -10,
      },
      loginHistory: {
        $each: [
          {
            ip: req.ip,
            userAgent: req.headers['user-agent']?.slice(0, 200),
            provider,
            success: true,
            at: new Date(),
          },
        ],
        $slice: -25,
      },
    },
    $set: { lastLoginAt: new Date() },
  });

  setAuthCookies(res, accessToken, refresh.raw);
  return accessToken;
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { firstName, middleName, lastName, email, password, mobile, country } = req.body;
  const normalizedEmail = email.toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing && !existing.deletedAt) {
    throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const rawVerify = randomToken(32);

  const user = await User.create({
    firstName,
    middleName,
    lastName,
    email: normalizedEmail,
    passwordHash,
    mobile,
    country,
    role: 'user',
    status: 'active',
    emailVerified: false,
    emailVerifyTokenHash: hashToken(rawVerify),
    emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    acceptedTermsAt: new Date(),
    authProviders: ['local'],
  });

  await UserProfile.create({
    userId: user._id,
    personalInfo: {
      firstName,
      middleName,
      lastName,
      email: normalizedEmail,
      mobile,
      country,
      otherSocials: [],
      hiddenFields: [],
    },
    summary: {
      id: 'default',
      label: 'Primary Summary',
      headline: '',
      shortSummary: '',
      detailedSummary: '',
      careerObjective: '',
      keyStrengths: [],
      isDefault: true,
    },
    summaryVersions: [],
    experiences: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
    languages: [],
    additionalSections: {},
    customSections: [],
    sectionMeta: {},
    completionPercentage: 12,
  });

  const verifyUrl = `${env.clientUrl}/verify-email?token=${rawVerify}`;
  await sendMail(
    normalizedEmail,
    'Verify your Dysonway CV Studio account',
    `<p>Welcome ${firstName}!</p><p>Verify your email by clicking: <a href="${verifyUrl}">${verifyUrl}</a></p>`
  );

  const accessToken = await issueSession(user, req, res, 'local');
  await recordAudit({ actorId: String(user._id), actorEmail: user.email, actorRole: user.role, action: 'AUTH_REGISTER', ip: req.ip });

  res.status(201).json({
    success: true,
    data: {
      user: serializeUser(user),
      accessToken,
      verificationNotice: env.smtpHost ? 'Verification email sent.' : 'Account ready! (SMTP not configured in dev; verification link logged to server.)',
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase(), deletedAt: null }).select('+passwordHash');

  if (!user || !user.passwordHash) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }
  if (user.status === 'suspended') {
    throw new AppError('Your account has been suspended. Please contact support.', 403, 'ACCOUNT_SUSPENDED');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    await User.findByIdAndUpdate(user._id, {
      $push: {
        loginHistory: {
          $each: [{ ip: req.ip, userAgent: req.headers['user-agent']?.slice(0, 200), provider: 'local', success: false, at: new Date() }],
          $slice: -25,
        },
      },
    });
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const accessToken = await issueSession(user, req, res, 'local');
  await recordAudit({ actorId: String(user._id), actorEmail: user.email, actorRole: user.role, action: 'AUTH_LOGIN', ip: req.ip });

  res.json({ success: true, data: { user: serializeUser(user), accessToken } });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const rawRefresh = req.cookies?.dy_refresh;
  if (!rawRefresh) {
    throw new AppError('Refresh token missing', 401, 'NO_REFRESH_TOKEN');
  }

  const tokenHash = hashToken(rawRefresh);
  const user = await User.findOne({
    deletedAt: null,
    sessions: { $elemMatch: { tokenHash, expiresAt: { $gt: new Date() } } },
  }).select('+sessions');

  if (!user) {
    clearAuthCookies(res);
    throw new AppError('Session expired. Please log in again.', 401, 'SESSION_EXPIRED');
  }
  if (user.status === 'suspended') {
    clearAuthCookies(res);
    throw new AppError('Account suspended.', 403, 'ACCOUNT_SUSPENDED');
  }

  // Rotate refresh token
  const newRefresh = generateRefreshToken();
  user.sessions = (user.sessions || []).filter((s) => s.tokenHash !== tokenHash);
  user.sessions.push({
    tokenHash: newRefresh.hash,
    userAgent: req.headers['user-agent']?.slice(0, 200),
    ip: req.ip,
    createdAt: new Date(),
    lastUsedAt: new Date(),
    expiresAt: newRefresh.expiresAt,
  });
  await user.save();

  const accessToken = signAccessToken({ sub: String(user._id), email: user.email, role: user.role });
  setAuthCookies(res, accessToken, newRefresh.raw);

  res.json({ success: true, data: { accessToken, user: serializeUser(user) } });
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  const rawRefresh = req.cookies?.dy_refresh;
  if (rawRefresh) {
    const tokenHash = hashToken(rawRefresh);
    await User.updateOne({ 'sessions.tokenHash': tokenHash }, { $pull: { sessions: { tokenHash } } });
  }
  clearAuthCookies(res);
  res.json({ success: true, message: 'Logged out successfully.' });
});

export const me = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!.id).select('+sessions');
  if (!user) throw new AppError('User not found', 404);
  res.json({
    success: true,
    data: {
      user: serializeUser(user),
      sessionCount: (user.sessions || []).length,
      loginHistory: (user.loginHistory || []).slice(-10).reverse(),
    },
  });
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const token = String(req.body?.token || req.query?.token || '');
  if (!token) throw new AppError('Verification token is required', 400);

  const user = await User.findOne({
    emailVerifyTokenHash: hashToken(token),
    emailVerifyExpires: { $gt: new Date() },
  }).select('+emailVerifyTokenHash +emailVerifyExpires');

  if (!user) throw new AppError('Verification link is invalid or expired.', 400, 'INVALID_TOKEN');

  user.emailVerified = true;
  user.emailVerifyTokenHash = undefined;
  user.emailVerifyExpires = undefined;
  await user.save();

  res.json({ success: true, message: 'Email verified successfully.' });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase(), deletedAt: null });

  if (user) {
    const rawToken = randomToken(32);
    user.passwordResetTokenHash = hashToken(rawToken);
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
    await sendMail(
      user.email,
      'Reset your Dysonway CV Studio password',
      `<p>Click here to reset your password (expires in 1 hour): <a href="${resetUrl}">${resetUrl}</a></p>`
    );
  }

  // Always return success to prevent email enumeration
  res.json({ success: true, message: 'If an account matches that email, a password reset link has been sent.' });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body;
  const user = await User.findOne({
    passwordResetTokenHash: hashToken(token),
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetTokenHash +passwordResetExpires +sessions');

  if (!user) throw new AppError('Reset link is invalid or expired.', 400, 'INVALID_TOKEN');

  user.passwordHash = await bcrypt.hash(password, 12);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  user.sessions = []; // Revoke all existing sessions
  await user.save();

  clearAuthCookies(res);
  res.json({ success: true, message: 'Password reset successful. Please log in with your new password.' });
});

export const deleteAccount = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  await Promise.all([
    ResumeVersion.deleteMany({ userId }),
    Resume.deleteMany({ userId }),
    UserProfile.deleteMany({ userId }),
    CustomTheme.deleteMany({ userId }),
    DownloadHistory.deleteMany({ userId }),
    UserFavorite.deleteMany({ userId }),
    User.findByIdAndDelete(userId),
  ]);
  clearAuthCookies(res);
  res.json({ success: true, message: 'Account and all associated data permanently deleted.' });
});

export const oauthCallbackSuccess = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as any;
  if (!user) {
    return res.redirect(`${env.clientUrl}/login?error=oauth_failed`);
  }
  await issueSession(user, req, res, 'google');
  res.redirect(`${env.clientUrl}/oauth/callback?provider=google`);
});

export const linkedinStart = asyncHandler(async (_req: Request, res: Response) => {
  if (!env.linkedinClientId || !env.linkedinClientSecret) {
    return res.redirect(`${env.clientUrl}/login?error=linkedin_not_configured`);
  }
  const state = randomToken(16);
  res.cookie('dy_li_state', state, { httpOnly: true, sameSite: 'lax', secure: env.isProd, maxAge: 10 * 60 * 1000 });
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: env.linkedinClientId,
    redirect_uri: env.linkedinCallbackUrl,
    state,
    scope: 'openid profile email',
  });
  res.redirect(`https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`);
});

export const linkedinCallback = asyncHandler(async (req: Request, res: Response) => {
  const { code, state } = req.query;
  const savedState = req.cookies?.dy_li_state;
  res.clearCookie('dy_li_state');

  if (!code || !state || state !== savedState) {
    return res.redirect(`${env.clientUrl}/login?error=linkedin_state_invalid`);
  }

  const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: String(code),
      redirect_uri: env.linkedinCallbackUrl,
      client_id: env.linkedinClientId,
      client_secret: env.linkedinClientSecret,
    }),
  });

  if (!tokenRes.ok) return res.redirect(`${env.clientUrl}/login?error=linkedin_token_failed`);
  const tokenData: any = await tokenRes.json();

  const userInfoRes = await fetch('https://api.linkedin.com/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!userInfoRes.ok) return res.redirect(`${env.clientUrl}/login?error=linkedin_userinfo_failed`);
  const info: any = await userInfoRes.json();

  const email = String(info.email || '').toLowerCase();
  if (!email) return res.redirect(`${env.clientUrl}/login?error=linkedin_no_email`);

  const firstName = info.given_name || info.name?.split(' ')[0] || 'User';
  const lastName = info.family_name || info.name?.split(' ').slice(1).join(' ') || '';
  const photo = info.picture || '';

  let user = await User.findOne({ $or: [{ linkedinId: info.sub }, { email }] });
  if (!user) {
    user = await User.create({
      firstName,
      lastName: lastName || firstName,
      email,
      avatar: photo,
      linkedinId: info.sub,
      emailVerified: !!info.email_verified,
      authProviders: ['linkedin'],
      acceptedTermsAt: new Date(),
    });
    await UserProfile.create({
      userId: user._id,
      personalInfo: { firstName, lastName, email, profilePhoto: photo, otherSocials: [], hiddenFields: [] },
      importedPendingReview: { source: 'linkedin', firstName, lastName, email, profilePhoto: photo },
    });
  } else {
    if (!user.linkedinId) user.linkedinId = info.sub;
    if (!user.authProviders.includes('linkedin')) user.authProviders.push('linkedin');
    await user.save();
    await UserProfile.findOneAndUpdate(
      { userId: user._id },
      { $set: { importedPendingReview: { source: 'linkedin', firstName, lastName, email, profilePhoto: photo } } },
      { upsert: true }
    );
  }

  await issueSession(user, req, res, 'linkedin');
  res.redirect(`${env.clientUrl}/oauth/callback?provider=linkedin`);
});

export const oauthStatus = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      google: Boolean(env.googleClientId && env.googleClientSecret),
    },
  });
});
