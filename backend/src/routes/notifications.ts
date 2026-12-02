import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { Notification } from '../models/Notification.js';
import { Registration } from '../models/Registration.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { Opportunity } from '../models/Opportunity.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();
router.use(authenticate);

async function syncStudentReminders(userId: string) {
  const profile = await StudentProfile.findOne({ userId }).lean();
  if (!profile) return;

  const now = new Date();
  const inThreeDays = new Date(now.getTime() + 3 * 86400000);
  const inFiveDays = new Date(now.getTime() + 5 * 86400000);

  const regs = await Registration.find({
    studentId: userId,
    status: { $in: ['registered', 'confirmed'] },
  })
    .populate('opportunityId')
    .lean();

  for (const r of regs) {
    const opp = r.opportunityId as unknown as {
      _id: { toString(): string };
      title: string;
      date: Date;
      time: string;
      venue: string;
    } | null;
    if (!opp) continue;
    const d = new Date(opp.date);
    if (d >= now && d <= inThreeDays) {
      await createNotification({
        userId,
        type: 'reminder',
        title: `Upcoming event: ${opp.title}`,
        message: `Scheduled on ${d.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
        })} at ${opp.time} (${opp.venue}).`,
        link: `/app/opportunities/${opp._id.toString()}`,
        dedupeKey: `event-rem-${opp._id.toString()}`,
      });
    }
  }

  const regOppIds = new Set(
    regs
      .filter((r) => r.opportunityId)
      .map((r) => (r.opportunityId as unknown as { _id: { toString(): string } })._id.toString())
  );

  if (profile.savedOpportunities?.length) {
    const savedOpps = await Opportunity.find({
      _id: { $in: profile.savedOpportunities },
      approvalStatus: 'approved',
      status: 'open',
      registrationDeadline: { $gte: now, $lte: inFiveDays },
    }).lean();

    for (const opp of savedOpps) {
      if (regOppIds.has(opp._id.toString())) continue;
      await createNotification({
        userId,
        type: 'deadline',
        title: `Deadline approaching: ${opp.title}`,
        message: `Registration closes on ${new Date(opp.registrationDeadline).toLocaleDateString(
          'en-IN',
          { day: 'numeric', month: 'short' }
        )}.`,
        link: `/app/opportunities/${opp._id.toString()}`,
        dedupeKey: `deadline-rem-${opp._id.toString()}`,
      });
    }
  }
}

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    if (req.user!.role === 'student') {
      await syncStudentReminders(userId);
    }

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    const unreadCount = notifications.filter((n) => !n.read).length;

    res.json({ notifications, unreadCount });
  } catch (err) {
    console.error('[Notifications Get Error]', err);
    res.status(500).json({ error: 'Failed to load notifications.' });
  }
});

router.patch('/:id/read', async (req: AuthRequest, res: Response) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif || notif.userId.toString() !== req.user!.id) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }

    notif.read = req.body?.read !== undefined ? Boolean(req.body.read) : true;
    await notif.save();
    res.json({ notification: notif });
  } catch (err) {
    console.error('[Notification Read Error]', err);
    res.status(500).json({ error: 'Failed to update notification.' });
  }
});

router.post('/read-all', async (req: AuthRequest, res: Response) => {
  try {
    await Notification.updateMany({ userId: req.user!.id, read: false }, { $set: { read: true } });
    res.json({ updated: true });
  } catch (err) {
    console.error('[Read All Error]', err);
    res.status(500).json({ error: 'Failed to mark notifications as read.' });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif || notif.userId.toString() !== req.user!.id) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }
    await notif.deleteOne();
    res.json({ deleted: true });
  } catch (err) {
    console.error('[Delete Notification Error]', err);
    res.status(500).json({ error: 'Failed to delete notification.' });
  }
});

export default router;
