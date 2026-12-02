import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { opportunitySchema } from '../validators/schemas.js';
import { Opportunity } from '../models/Opportunity.js';
import { OrganizerProfile } from '../models/OrganizerProfile.js';
import { Registration } from '../models/Registration.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { Achievement } from '../models/Achievement.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();
router.use(authenticate, authorize('organizer'));

function mapCategoryToPortfolio(oppCategory: string): string {
  const valid = ['Workshop', 'Competition', 'Hackathon', 'Project', 'Club', 'Volunteering'];
  if (valid.includes(oppCategory)) return oppCategory;
  return 'Achievement';
}

router.get('/dashboard', async (req: AuthRequest, res: Response) => {
  try {
    const organizerId = req.user!.id;
    const [profile, opportunities] = await Promise.all([
      OrganizerProfile.findOne({ userId: organizerId }).lean(),
      Opportunity.find({ organizerId }).sort({ createdAt: -1 }).lean(),
    ]);

    const oppIds = opportunities.map((o) => o._id);
    const registrations = oppIds.length
      ? await Registration.find({ opportunityId: { $in: oppIds } }).lean()
      : [];

    const now = new Date();
    const totalOpportunities = opportunities.length;
    const activeOpportunities = opportunities.filter(
      (o) => o.approvalStatus === 'approved' && o.status === 'open' && new Date(o.date) >= now
    ).length;

    const activeRegs = registrations.filter((r) => !['cancelled', 'removed'].includes(r.status));
    const totalRegistrations = activeRegs.length;

    const attendanceStats = {
      registered: activeRegs.filter((r) => r.status === 'registered').length,
      confirmed: activeRegs.filter((r) => r.status === 'confirmed').length,
      attended: activeRegs.filter((r) => r.status === 'attended').length,
      cancelled: registrations.filter((r) => r.status === 'cancelled').length,
    };

    const categoryMap = new Map<string, number>();
    for (const o of opportunities) {
      categoryMap.set(o.category, (categoryMap.get(o.category) || 0) + 1);
    }
    const categoryDistribution = Array.from(categoryMap.entries()).map(([category, count]) => ({
      category,
      count,
    }));

    const registrationDistribution = opportunities.map((o) => ({
      opportunityId: o._id.toString(),
      title: o.title,
      registered: o.registeredCount,
      totalSeats: o.totalSeats,
    }));

    res.json({
      profile,
      opportunities: opportunities.map((o) => ({
        ...o,
        id: o._id.toString(),
        availableSeats: Math.max(0, o.totalSeats - o.registeredCount),
      })),
      analytics: {
        totalOpportunities,
        activeOpportunities,
        totalRegistrations,
        attendanceStats,
        categoryDistribution,
        registrationDistribution,
      },
    });
  } catch (err) {
    console.error('[Organizer Dashboard Error]', err);
    res.status(500).json({ error: 'Failed to load organizer dashboard.' });
  }
});

router.post(
  '/opportunities',
  validateBody(opportunitySchema),
  async (req: AuthRequest, res: Response) => {
    try {
      const organizerId = req.user!.id;
      const orgProfile = await OrganizerProfile.findOne({ userId: organizerId }).lean();
      const data = req.body;

      const opportunity = await Opportunity.create({
        title: data.title,
        description: data.description,
        category: data.category,
        organizerId,
        organizerName: orgProfile?.organizationName || req.user!.name,
        organizerVerified: Boolean(orgProfile?.verified),
        date: new Date(data.date),
        time: data.time,
        durationHours: data.durationHours,
        registrationDeadline: new Date(data.registrationDeadline),
        mode: data.mode,
        venue: data.venue,
        address: data.address,
        city: data.city,
        coordinates: data.coordinates,
        requiredSkills: data.requiredSkills,
        tags: data.tags,
        relevantGoals: data.relevantGoals,
        experienceLevel: data.experienceLevel,
        totalSeats: data.totalSeats,
        registeredCount: 0,
        approvalStatus: 'pending',
        status: data.status || 'open',
      });

      res.status(201).json({ opportunity });
    } catch (err) {
      console.error('[Create Opportunity Error]', err);
      res.status(500).json({ error: 'Failed to create opportunity.' });
    }
  }
);

router.put(
  '/opportunities/:id',
  validateBody(opportunitySchema),
  async (req: AuthRequest, res: Response) => {
    try {
      const organizerId = req.user!.id;
      const opp = await Opportunity.findById(req.params.id);
      if (!opp) {
        res.status(404).json({ error: 'Opportunity not found.' });
        return;
      }
      if (opp.organizerId.toString() !== organizerId) {
        res.status(403).json({ error: 'You can only edit your own opportunities.' });
        return;
      }

      const data = req.body;
      if (data.totalSeats < opp.registeredCount) {
        res.status(400).json({
          error: `Total seats cannot be lower than current registrations (${opp.registeredCount}).`,
        });
        return;
      }

      opp.title = data.title;
      opp.description = data.description;
      opp.category = data.category;
      opp.date = new Date(data.date);
      opp.time = data.time;
      opp.durationHours = data.durationHours;
      opp.registrationDeadline = new Date(data.registrationDeadline);
      opp.mode = data.mode;
      opp.venue = data.venue;
      opp.address = data.address;
      opp.city = data.city;
      if (data.coordinates) opp.coordinates = data.coordinates;
      opp.requiredSkills = data.requiredSkills;
      opp.tags = data.tags;
      opp.relevantGoals = data.relevantGoals;
      opp.experienceLevel = data.experienceLevel;
      opp.totalSeats = data.totalSeats;
      if (data.status) opp.status = data.status;

      await opp.save();
      res.json({ opportunity: opp });
    } catch (err) {
      console.error('[Update Opportunity Error]', err);
      res.status(500).json({ error: 'Failed to update opportunity.' });
    }
  }
);

router.delete('/opportunities/:id', async (req: AuthRequest, res: Response) => {
  try {
    const organizerId = req.user!.id;
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    if (opp.organizerId.toString() !== organizerId) {
      res.status(403).json({ error: 'You can only delete your own opportunities.' });
      return;
    }

    const regs = await Registration.find({
      opportunityId: opp._id,
      status: { $nin: ['cancelled', 'removed'] },
    }).lean();

    await Promise.all(
      regs.map((r) =>
        createNotification({
          userId: r.studentId,
          type: 'moderation',
          title: `Opportunity removed: ${opp.title}`,
          message: 'The organizer removed this listing.',
          link: '/app/explore',
        })
      )
    );

    await Registration.deleteMany({ opportunityId: opp._id });
    await opp.deleteOne();

    res.json({ deleted: true });
  } catch (err) {
    console.error('[Delete Opportunity Error]', err);
    res.status(500).json({ error: 'Failed to delete opportunity.' });
  }
});

router.get('/opportunities/:id/registrations', async (req: AuthRequest, res: Response) => {
  try {
    const organizerId = req.user!.id;
    const opp = await Opportunity.findById(req.params.id).lean();
    if (!opp) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    if (opp.organizerId.toString() !== organizerId) {
      res.status(403).json({ error: 'You cannot access another organizer’s registrations.' });
      return;
    }

    const regs = await Registration.find({ opportunityId: opp._id })
      .sort({ createdAt: -1 })
      .lean();
    const studentIds = regs.map((r) => r.studentId);
    const profiles = await StudentProfile.find({ userId: { $in: studentIds } })
      .select('userId fullName department academicYear section avatarHue')
      .lean();
    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

    const participants = regs.map((r) => {
      const sp = profileMap.get(r.studentId.toString());
      return {
        registrationId: r._id.toString(),
        studentId: r.studentId.toString(),
        studentName: sp?.fullName || 'Student',
        department: sp?.department || '',
        academicYear: sp?.academicYear || '',
        section: sp?.section || '',
        avatarHue: sp?.avatarHue ?? 262,
        status: r.status,
        registeredAt: r.createdAt,
        attendedAt: r.attendedAt || null,
      };
    });

    res.json({
      opportunity: {
        id: opp._id.toString(),
        title: opp.title,
        totalSeats: opp.totalSeats,
        registeredCount: opp.registeredCount,
      },
      participants,
    });
  } catch (err) {
    console.error('[Organizer Registrations Error]', err);
    res.status(500).json({ error: 'Failed to load participant registrations.' });
  }
});

router.patch('/registrations/:regId', async (req: AuthRequest, res: Response) => {
  try {
    const organizerId = req.user!.id;
    const nextStatus = req.body?.status;
    if (!['registered', 'confirmed', 'attended', 'removed'].includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid participant status.' });
      return;
    }

    const reg = await Registration.findById(req.params.regId);
    if (!reg) {
      res.status(404).json({ error: 'Registration record not found.' });
      return;
    }

    const opp = await Opportunity.findById(reg.opportunityId);
    if (!opp || opp.organizerId.toString() !== organizerId) {
      res.status(403).json({ error: 'You cannot modify registrations for another organizer.' });
      return;
    }

    const prevStatus = reg.status;
    reg.status = nextStatus;
    if (nextStatus === 'attended') {
      reg.attendedAt = new Date();
    }
    await reg.save();

    // Sync seat count if removed or restored
    if (prevStatus !== 'removed' && prevStatus !== 'cancelled' && nextStatus === 'removed') {
      await Opportunity.findOneAndUpdate(
        { _id: opp._id, registeredCount: { $gt: 0 } },
        { $inc: { registeredCount: -1 } }
      );
    } else if (prevStatus === 'removed' && nextStatus !== 'removed') {
      await Opportunity.findByIdAndUpdate(opp._id, { $inc: { registeredCount: 1 } });
    }

    // Auto-add organizer-verified record to student portfolio when marked attended
    if (nextStatus === 'attended') {
      await Achievement.updateOne(
        { studentId: reg.studentId, opportunityId: opp._id },
        {
          $set: {
            studentId: reg.studentId,
            opportunityId: opp._id,
            title: opp.title,
            category: mapCategoryToPortfolio(opp.category),
            date: opp.date,
            description: `Verified participation in ${opp.title} organized by ${opp.organizerName}.`,
            skills: opp.requiredSkills,
            hours: opp.category === 'Volunteering' ? opp.durationHours : 0,
            verificationStatus: 'organizer-verified',
            verifiedByOrganizerName: opp.organizerName,
            isSample: false,
          },
        },
        { upsert: true }
      );

      await createNotification({
        userId: reg.studentId,
        type: 'registration',
        title: `Attendance verified: ${opp.title}`,
        message: 'Your verified participation has been added to your Experience Portfolio.',
        link: '/app/portfolio',
      });
    } else if (nextStatus === 'confirmed') {
      await createNotification({
        userId: reg.studentId,
        type: 'registration',
        title: `Registration confirmed: ${opp.title}`,
        message: `${opp.organizerName} confirmed your spot.`,
        link: `/app/opportunities/${opp._id.toString()}`,
      });
    } else if (nextStatus === 'removed') {
      await createNotification({
        userId: reg.studentId,
        type: 'registration',
        title: `Registration removed: ${opp.title}`,
        message: 'The organizer updated your registration status.',
        link: `/app/opportunities/${opp._id.toString()}`,
      });
    }

    res.json({ registration: reg });
  } catch (err) {
    console.error('[Update Registration Status Error]', err);
    res.status(500).json({ error: 'Failed to update participant status.' });
  }
});

export default router;
