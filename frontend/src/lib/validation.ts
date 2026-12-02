import { z } from 'zod';

export const loginFormSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/\d/, 'Include at least one number'),
    confirmPassword: z.string(),
    role: z.enum(['student', 'organizer']),
    organizationName: z.string().trim().optional(),
    departmentOrClub: z.string().trim().optional(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const onboardingFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  collegeEmail: z.string().trim().email('Valid college email is required'),
  college: z.string().trim().min(2, 'College name is required'),
  department: z.string().trim().min(2, 'Department is required'),
  academicYear: z.enum(['First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Postgraduate']),
  section: z.string().trim().optional(),
  bio: z.string().trim().max(500).optional(),
  skills: z.array(z.string()),
  interests: z.array(z.string()).min(1, 'Select at least one interest'),
  careerGoal: z.string().min(1, 'Select a career goal'),
  preferredCategories: z.array(z.string()),
  availableDays: z.array(z.string()),
  experienceLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  city: z.string().trim().min(2, 'City is required'),
});
