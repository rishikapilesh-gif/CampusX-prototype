import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { User } from '../models/User.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { OrganizerProfile } from '../models/OrganizerProfile.js';
import { validateBody } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../validators/schemas.js';
import { authenticate, AuthRequest, signToken } from '../middleware/auth.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

function hashHue(input: string): number {
  let h = 0;
  for (const ch of input) {
    h = (h * 31 + ch.charCodeAt(0)) | 0;
  }
  return Math.abs(h) % 360;
}

export function computeProfileCompletion(profile: {
  fullName?: string;
  collegeEmail?: string;
  college?: string;
  department?: string;
  academicYear?: string;
  skills?: string[];
  interests?: string[];
  careerGoal?: string;
  preferredCategories?: string[];
  availableDays?: string[];
  experienceLevel?: string;
}): number {
  const checks = [
    Boolean(profile.fullName),
    Boolean(profile.collegeEmail),
    Boolean(profile.college),
    Boolean(profile.department),
    Boolean(profile.academicYear),
    (profile.skills?.length || 0) > 0,
    (profile.interests?.length || 0) > 0,
    Boolean(profile.careerGoal),
    (profile.preferredCategories?.length || 0) > 0,
    (profile.availableDays?.length || 0) > 0,
    Boolean(profile.experienceLevel),
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
}

router.post('/register', authLimiter, validateBody(registerSchema), async (req, res: Response) => {
  try {
    const { name, email, password, role, organizationName, departmentOrClub } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      passwordHash,
      role,
      name,
    });

    const hue = hashHue(name);
    let profile: unknown = null;

    if (role === 'student') {
      profile = await StudentProfile.create({
        userId: user._id,
        fullName: name,
        collegeEmail: email,
        avatarHue: hue,
        onboarded: false,
      });
      await createNotification({
        userId: user._id,
        type: 'opportunity',
        title: 'Welcome to CampusX',
        message: 'Complete your onboarding profile to unlock personalized opportunity matches.',
        link: '/onboarding',
      });
    } else {
      profile = await OrganizerProfile.create({
        userId: user._id,
        organizationName: organizationName?.trim() || `${name}'s Organization`,
        contactName: name,
        departmentOrClub: departmentOrClub?.trim() || 'Student Club',
        verified: false,
        avatarHue: hue,
      });
      await createNotification({
        userId: user._id,
        type: 'moderation',
        title: 'Welcome, Organizer',
        message: 'You can create opportunities now. Listings appear to students once approved by an admin.',
        link: '/app/organizer',
      });
    }

    const token = signToken({ userId: user._id.toString(), role: user.role });

    res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name,
      },
      profile,
    });
  } catch (err) {
    console.error('[Register Error]', err);
    res.status(500).json({ error: 'Registration failed.' });
  }
});

router.post('/login', authLimiter, validateBody(loginSchema), async (req, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    if (user.isSuspended) {
      res.status(403).json({ error: 'This account has been suspended. Contact an administrator.' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    let profile: unknown = null;
    if (user.role === 'student') {
      profile = await StudentProfile.findOne({ userId: user._id });
    } else if (user.role === 'organizer') {
      profile = await OrganizerProfile.findOne({ userId: user._id });
    }

    const token = signToken({ userId: user._id.toString(), role: user.role });

    res.json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name,
        isDemo: user.isDemo,
      },
      profile,
    });
  } catch (err) {
    console.error('[Login Error]', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    let profile: unknown = null;
    let profileCompletion = 100;
    if (user.role === 'student') {
      const sp = await StudentProfile.findOne({ userId: user._id });
      profile = sp;
      profileCompletion = sp ? computeProfileCompletion(sp) : 0;
    } else if (user.role === 'organizer') {
      profile = await OrganizerProfile.findOne({ userId: user._id });
    }

    res.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name,
        isDemo: user.isDemo,
      },
      profile,
      profileCompletion,
    });
  } catch (err) {
    console.error('[Me Error]', err);
    res.status(500).json({ error: 'Failed to load profile.' });
  }
});

export default router;
