import { z } from 'zod';

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(80),
  middleName: z.string().trim().max(80).optional().or(z.literal('')),
  lastName: z.string().trim().min(1, 'Last name is required').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  confirmPassword: z.string(),
  mobile: z.string().trim().max(30).optional().or(z.literal('')),
  country: z.string().trim().max(80).optional().or(z.literal('')),
  acceptTerms: z.boolean().refine((v) => v === true, 'You must accept the Terms & Privacy Policy'),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const createResumeSchema = z.object({
  title: z.string().trim().min(1, 'Resume title is required').max(120),
  targetRole: z.string().trim().max(120).optional(),
  targetCompany: z.string().trim().max(120).optional(),
  templateId: z.string().trim().min(1).default('classic-01'),
});

export const jobDescriptionSchema = z.object({
  title: z.string().trim().min(2).max(150).optional(),
  company: z.string().trim().max(150).optional(),
  description: z.string().trim().min(30, 'Paste at least 30 characters of the job description'),
});
