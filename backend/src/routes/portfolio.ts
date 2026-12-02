import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { achievementSchema } from '../validators/schemas.js';
import { Achievement } from '../models/Achievement.js';
import { Registration } from '../models/Registration.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { Project } from '../models/Project.js';

const router = Router();
router.use(authenticate, authorize('student'));

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const [profile, achievements, registrations, projects] = await Promise.all([
      StudentProfile.findOne({ userId }).lean(),
      Achievement.find({ studentId: userId }).sort({ date: -1 }).lean(),
      Registration.find({ studentId: userId, status: { $ne: 'cancelled' } })
        .populate('opportunityId')
        .sort({ createdAt: -1 })
        .lean(),
      Project.find({
        $or: [{ ownerId: userId }, { 'members.userId': userId }],
      })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const verifiedRecords = achievements.filter((a) => a.verificationStatus === 'organizer-verified');
    const selfReportedRecords = achievements.filter((a) => a.verificationStatus === 'self-reported');

    const verifiedVolunteeringHours = verifiedRecords
      .filter((a) => a.category === 'Volunteering')
      .reduce((sum, a) => sum + (a.hours || 0), 0);
    const totalVolunteeringHours = achievements
      .filter((a) => a.category === 'Volunteering')
      .reduce((sum, a) => sum + (a.hours || 0), 0);

    const demonstratedSkillsSet = new Set<string>(profile?.skills || []);
    for (const a of achievements) {
      for (const s of a.skills || []) demonstratedSkillsSet.add(s);
    }

    const stats = {
      workshopsCount: achievements.filter((a) => a.category === 'Workshop').length,
      competitionsCount: achievements.filter(
        (a) => a.category === 'Competition' || a.category === 'Hackathon'
      ).length,
      projectsCount:
        projects.length + achievements.filter((a) => a.category === 'Project').length,
      clubsCount: achievements.filter((a) => a.category === 'Club').length,
      certificatesCount: achievements.filter((a) => a.category === 'Certificate').length,
      totalAchievements: achievements.length,
      verifiedCount: verifiedRecords.length,
      selfReportedCount: selfReportedRecords.length,
      verifiedVolunteeringHours,
      totalVolunteeringHours,
    };

    const participationHistory = registrations
      .filter((r) => r.opportunityId)
      .map((r) => {
        const opp = r.opportunityId as unknown as {
          _id: { toString(): string };
          title: string;
          category: string;
          organizerName: string;
          date: Date;
          durationHours: number;
          mode: string;
        };
        return {
          registrationId: r._id.toString(),
          opportunityId: opp._id.toString(),
          title: opp.title,
          category: opp.category,
          organizerName: opp.organizerName,
          date: opp.date,
          durationHours: opp.durationHours,
          mode: opp.mode,
          status: r.status,
          attendedAt: r.attendedAt || null,
        };
      });

    res.json({
      profile,
      achievements,
      projects,
      participationHistory,
      demonstratedSkills: Array.from(demonstratedSkillsSet),
      stats,
    });
  } catch (err) {
    console.error('[Portfolio Get Error]', err);
    res.status(500).json({ error: 'Failed to load experience portfolio.' });
  }
});

router.post('/', validateBody(achievementSchema), async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const data = req.body;

    const achievement = await Achievement.create({
      studentId: userId,
      title: data.title,
      category: data.category,
      date: new Date(data.date),
      description: data.description,
      skills: data.skills,
      hours: data.hours,
      verificationStatus: 'self-reported',
      isSample: false,
    });

    res.status(201).json({ achievement });
  } catch (err) {
    console.error('[Portfolio Create Error]', err);
    res.status(500).json({ error: 'Failed to add portfolio record.' });
  }
});

router.put('/:id', validateBody(achievementSchema), async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const existing = await Achievement.findById(req.params.id);
    if (!existing || existing.studentId.toString() !== userId) {
      res.status(404).json({ error: 'Portfolio record not found.' });
      return;
    }

    if (existing.verificationStatus === 'organizer-verified') {
      res.status(403).json({
        error: 'Organizer-verified records cannot be edited by students.',
      });
      return;
    }

    const data = req.body;
    existing.title = data.title;
    existing.category = data.category;
    existing.date = new Date(data.date);
    existing.description = data.description;
    existing.skills = data.skills;
    existing.hours = data.hours;
    existing.isSample = false;
    await existing.save();

    res.json({ achievement: existing });
  } catch (err) {
    console.error('[Portfolio Update Error]', err);
    res.status(500).json({ error: 'Failed to update portfolio record.' });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const existing = await Achievement.findById(req.params.id);
    if (!existing || existing.studentId.toString() !== userId) {
      res.status(404).json({ error: 'Portfolio record not found.' });
      return;
    }

    if (existing.verificationStatus === 'organizer-verified') {
      res.status(403).json({
        error: 'Organizer-verified participation records cannot be deleted.',
      });
      return;
    }

    await existing.deleteOne();
    res.json({ deleted: true });
  } catch (err) {
    console.error('[Portfolio Delete Error]', err);
    res.status(500).json({ error: 'Failed to delete portfolio record.' });
  }
});

export default router;
