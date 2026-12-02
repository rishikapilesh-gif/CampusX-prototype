import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { OrganizerProfile } from '../models/OrganizerProfile.js';
import { Opportunity } from '../models/Opportunity.js';
import { Report } from '../models/Report.js';
import { Registration } from '../models/Registration.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();
router.use(authenticate, authorize('admin'));

router.get('/overview', async (_req: AuthRequest, res: Response) => {
  try {
    const [
      totalStudents,
      totalOrganizers,
      opportunities,
      organizers,
      reports,
      users,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'organizer' }),
      Opportunity.find({}).sort({ createdAt: -1 }).lean(),
      OrganizerProfile.find({}).populate('userId', 'email isSuspended createdAt').lean(),
      Report.find({}).populate('reporterId', 'name role').sort({ createdAt: -1 }).lean(),
      User.find({ role: { $ne: 'admin' } }).select('name email role isSuspended isDemo createdAt').sort({ createdAt: -1 }).lean(),
    ]);

    const pendingOpportunities = opportunities.filter((o) => o.approvalStatus === 'pending');

    res.json({
      stats: {
        totalStudents,
        totalOrganizers,
        totalOpportunities: opportunities.length,
        pendingApprovals: pendingOpportunities.length,
        approvedOpportunities: opportunities.filter((o) => o.approvalStatus === 'approved').length,
        openReports: reports.filter((r) => r.status === 'pending').length,
      },
      opportunities: opportunities.map((o) => ({
        ...o,
        id: o._id.toString(),
      })),
      organizers: organizers.map((org) => {
        const u = org.userId as unknown as {
          _id: { toString(): string };
          email: string;
          isSuspended: boolean;
          createdAt: Date;
        } | null;
        return {
          id: org._id.toString(),
          userId: u?._id?.toString() || '',
          email: u?.email || '',
          isSuspended: u?.isSuspended || false,
          organizationName: org.organizationName,
          contactName: org.contactName,
          departmentOrClub: org.departmentOrClub,
          verified: org.verified,
          verifiedAt: org.verifiedAt || null,
        };
      }),
      reports: reports.map((r) => ({
        ...r,
        id: r._id.toString(),
        reporterName: (r.reporterId as unknown as { name?: string })?.name || 'User',
      })),
      users: users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role,
        isSuspended: u.isSuspended,
        isDemo: u.isDemo,
        createdAt: u.createdAt,
      })),
    });
  } catch (err) {
    console.error('[Admin Overview Error]', err);
    res.status(500).json({ error: 'Failed to load moderation overview.' });
  }
});

router.patch('/organizers/:userId/verify', async (req: AuthRequest, res: Response) => {
  try {
    const verified = Boolean(req.body?.verified);
    const orgProfile = await OrganizerProfile.findOneAndUpdate(
      { userId: req.params.userId },
      {
        $set: {
          verified,
          verifiedAt: verified ? new Date() : undefined,
          verifiedBy: verified ? req.user!.id : undefined,
        },
      },
      { new: true }
    );

    if (!orgProfile) {
      res.status(404).json({ error: 'Organizer profile not found.' });
      return;
    }

    await Opportunity.updateMany(
      { organizerId: req.params.userId },
      { $set: { organizerVerified: verified } }
    );

    await createNotification({
      userId: String(req.params.userId),
      type: 'moderation',
      title: verified ? 'Organizer account verified' : 'Organizer verification removed',
      message: verified
        ? 'Your organization now displays a verified badge on CampusX.'
        : 'An administrator updated your organization verification status.',
      link: '/app/organizer',
    });

    res.json({ organizer: orgProfile });
  } catch (err) {
    console.error('[Verify Organizer Error]', err);
    res.status(500).json({ error: 'Failed to update organizer verification.' });
  }
});

router.patch('/opportunities/:id/moderate', async (req: AuthRequest, res: Response) => {
  try {
    const approvalStatus = req.body?.approvalStatus;
    const rejectionReason = typeof req.body?.rejectionReason === 'string' ? req.body.rejectionReason.trim() : '';

    if (!['approved', 'rejected'].includes(approvalStatus)) {
      res.status(400).json({ error: 'approvalStatus must be approved or rejected.' });
      return;
    }

    const opp = await Opportunity.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          approvalStatus,
          rejectionReason: approvalStatus === 'rejected' ? rejectionReason : '',
        },
      },
      { new: true }
    );

    if (!opp) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }

    await createNotification({
      userId: opp.organizerId,
      type: 'moderation',
      title:
        approvalStatus === 'approved'
          ? `Listing approved: ${opp.title}`
          : `Listing rejected: ${opp.title}`,
      message:
        approvalStatus === 'approved'
          ? 'Your opportunity is now visible in the student feed.'
          : rejectionReason || 'Your listing did not pass moderation review.',
      link: '/app/organizer',
    });

    // Notify interested students when a new opportunity is approved
    if (approvalStatus === 'approved' && opp.tags.length > 0) {
      const matchingStudents = await StudentProfile.find({
        interests: { $in: opp.tags },
        'notificationPrefs.opportunityAlerts': true,
      })
        .select('userId')
        .limit(25)
        .lean();

      await Promise.all(
        matchingStudents.map((st) =>
          createNotification({
            userId: st.userId,
            type: 'opportunity',
            title: `New relevant opportunity: ${opp.title}`,
            message: `${opp.category} by ${opp.organizerName} matches your interests.`,
            link: `/app/opportunities/${opp._id.toString()}`,
            dedupeKey: `approved-match-${opp._id.toString()}`,
          })
        )
      );
    }

    res.json({ opportunity: opp });
  } catch (err) {
    console.error('[Moderate Opportunity Error]', err);
    res.status(500).json({ error: 'Failed to moderate opportunity.' });
  }
});

router.delete('/opportunities/:id', async (req: AuthRequest, res: Response) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }

    await createNotification({
      userId: opp.organizerId,
      type: 'moderation',
      title: `Listing removed by admin: ${opp.title}`,
      message: 'An administrator removed this opportunity during moderation.',
      link: '/app/organizer',
    });

    await Registration.deleteMany({ opportunityId: opp._id });
    await opp.deleteOne();
    res.json({ deleted: true });
  } catch (err) {
    console.error('[Admin Delete Opportunity Error]', err);
    res.status(500).json({ error: 'Failed to remove opportunity.' });
  }
});

router.patch('/reports/:id', async (req: AuthRequest, res: Response) => {
  try {
    const status = req.body?.status;
    const resolutionNote = typeof req.body?.resolutionNote === 'string' ? req.body.resolutionNote.trim() : '';

    if (!['resolved', 'dismissed'].includes(status)) {
      res.status(400).json({ error: 'Report status must be resolved or dismissed.' });
      return;
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status,
          resolutionNote,
          reviewedBy: req.user!.id,
        },
      },
      { new: true }
    );

    if (!report) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    res.json({ report });
  } catch (err) {
    console.error('[Resolve Report Error]', err);
    res.status(500).json({ error: 'Failed to update report.' });
  }
});

router.patch('/users/:userId/suspend', async (req: AuthRequest, res: Response) => {
  try {
    const isSuspended = Boolean(req.body?.isSuspended);
    const target = await User.findById(req.params.userId);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (target.role === 'admin') {
      res.status(403).json({ error: 'Administrator accounts cannot be suspended.' });
      return;
    }

    target.isSuspended = isSuspended;
    await target.save();
    res.json({ user: { id: target._id.toString(), isSuspended: target.isSuspended } });
  } catch (err) {
    console.error('[Suspend User Error]', err);
    res.status(500).json({ error: 'Failed to update account status.' });
  }
});

export default router;
