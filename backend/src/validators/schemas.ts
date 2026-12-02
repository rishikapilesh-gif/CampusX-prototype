import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/\d/, 'Password must contain at least one number'),
  role: z.enum(['student', 'organizer']),
  organizationName: z.string().trim().optional(),
  departmentOrClub: z.string().trim().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const studentProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  collegeEmail: z.string().trim().email('Valid college email is required').toLowerCase(),
  college: z.string().trim().min(2).max(150).default('Sri Eshwar College of Engineering'),
  department: z.string().trim().min(2, 'Department is required'),
  academicYear: z.enum(['First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Postgraduate']),
  section: z.string().trim().max(20).optional().default(''),
  bio: z.string().trim().max(500).optional().default(''),
  skills: z.array(z.string().trim()).default([]),
  interests: z.array(z.string().trim()).min(1, 'Select at least one interest'),
  careerGoal: z.string().trim().min(1, 'Select a career goal'),
  preferredCategories: z.array(z.string().trim()).default([]),
  availableDays: z.array(z.string().trim()).default([]),
  experienceLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  city: z.string().trim().min(2).max(80).default('Coimbatore'),
  notificationPrefs: z
    .object({
      opportunityAlerts: z.boolean(),
      deadlineReminders: z.boolean(),
      connectionRequests: z.boolean(),
      projectUpdates: z.boolean(),
    })
    .optional(),
});

export const opportunitySchema = z
  .object({
    title: z.string().trim().min(4, 'Title must be at least 4 characters').max(160),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(3000),
    category: z.enum([
      'Workshop',
      'Competition',
      'Hackathon',
      'Technical',
      'Cultural',
      'Club',
      'Volunteering',
      'Research',
      'Project',
      'Community',
    ]),
    date: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Valid event date is required'),
    time: z.string().trim().min(2).max(40),
    durationHours: z.coerce.number().min(1).max(500),
    registrationDeadline: z
      .string()
      .refine((val) => !Number.isNaN(Date.parse(val)), 'Valid registration deadline is required'),
    mode: z.enum(['On-Campus', 'Nearby', 'Online']),
    venue: z.string().trim().min(2, 'Venue or Remote is required').max(160),
    address: z.string().trim().min(2, 'Address is required').max(250),
    city: z.string().trim().min(2).max(80).default('Coimbatore'),
    coordinates: z
      .object({
        lat: z.number().min(-90).max(90).optional(),
        lng: z.number().min(-180).max(180).optional(),
      })
      .optional(),
    requiredSkills: z.array(z.string().trim()).default([]),
    tags: z.array(z.string().trim()).min(1, 'Select at least one topic tag'),
    relevantGoals: z.array(z.string().trim()).default([]),
    experienceLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']),
    totalSeats: z.coerce.number().int().min(1).max(5000),
    status: z.enum(['open', 'closed', 'cancelled', 'completed']).optional(),
  })
  .refine(
    (data) => new Date(data.registrationDeadline) <= new Date(data.date),
    {
      message: 'Registration deadline must be on or before the event date',
      path: ['registrationDeadline'],
    }
  );

export const talentSubmissionSchema = z.object({
  answers: z
    .array(z.number().int().min(0).max(3))
    .length(8, 'All 8 questions must be answered'),
});

export const projectSchema = z.object({
  title: z.string().trim().min(3, 'Project title must be at least 3 characters').max(140),
  problemStatement: z.string().trim().min(10, 'Problem statement is required').max(1000),
  description: z.string().trim().min(10, 'Description is required').max(2500),
  category: z.string().trim().min(2),
  requiredSkills: z.array(z.string().trim()).default([]),
  deadline: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Valid deadline is required'),
  roles: z
    .array(
      z.object({
        name: z.string().trim().min(2, 'Role name is required'),
        requiredCount: z.coerce.number().int().min(1).max(20),
        skills: z.array(z.string().trim()).default([]),
      })
    )
    .min(1, 'Add at least one team role'),
  recruitmentStatus: z.enum(['Recruiting', 'In progress', 'Completed']).optional(),
});

export const projectApplicationSchema = z.object({
  roleName: z.string().trim().min(1, 'Role is required'),
  message: z.string().trim().min(5, 'Please include a short message (at least 5 characters)').max(1000),
});

export const achievementSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(160),
  category: z.enum([
    'Workshop',
    'Competition',
    'Hackathon',
    'Project',
    'Club',
    'Volunteering',
    'Certificate',
    'Achievement',
  ]),
  date: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Valid date is required'),
  description: z.string().trim().max(1000).optional().default(''),
  skills: z.array(z.string().trim()).default([]),
  hours: z.coerce.number().min(0).max(2000).default(0),
});

export const reportSchema = z.object({
  targetType: z.enum(['opportunity', 'project', 'user']),
  targetId: z.string().min(1),
  reason: z.string().trim().min(3, 'Reason is required').max(200),
  details: z.string().trim().max(1000).optional().default(''),
});
