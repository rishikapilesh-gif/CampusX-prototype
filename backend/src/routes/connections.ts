import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { Connection } from '../models/Connection.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { User } from '../models/User.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();
router.use(authenticate, authorize('student'));

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const myProfile = await StudentProfile.findOne({ userId }).select('interests').lean();
    const myInterests = new Set((myProfile?.interests || []).map((i) => i.toLowerCase()));

    const connections = await Connection.find({
      $or: [{ requesterId: userId }, { recipientId: userId }],
      status: { $in: ['pending', 'accepted'] },
    })
      .sort({ updatedAt: -1 })
      .lean();

    const otherIds = connections.map((c) =>
      c.requesterId.toString() === userId ? c.recipientId : c.requesterId
    );

    const profiles = await StudentProfile.find({ userId: { $in: otherIds } })
      .select('userId fullName college department academicYear bio skills interests careerGoal experienceLevel avatarHue')
      .lean();
    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

    const connected: unknown[] = [];
    const incoming: unknown[] = [];
    const outgoing: unknown[] = [];

    for (const c of connections) {
      const isRequester = c.requesterId.toString() === userId;
      const otherId = isRequester ? c.recipientId.toString() : c.requesterId.toString();
      const prof = profileMap.get(otherId);
      if (!prof) continue;

      const sharedInterests = (prof.interests || []).filter((i) =>
        myInterests.has(i.toLowerCase())
      );

      const entry = {
        connectionId: c._id.toString(),
        status: c.status,
        createdAt: c.createdAt,
        student: {
          userId: prof.userId.toString(),
          fullName: prof.fullName,
          college: prof.college,
          department: prof.department,
          academicYear: prof.academicYear,
          bio: prof.bio,
          skills: prof.skills,
          interests: prof.interests,
          careerGoal: prof.careerGoal,
          experienceLevel: prof.experienceLevel,
          avatarHue: prof.avatarHue,
          sharedInterests,
        },
      };

      if (c.status === 'accepted') connected.push(entry);
      else if (isRequester) outgoing.push(entry);
      else incoming.push(entry);
    }

    res.json({ connected, incoming, outgoing });
  } catch (err) {
    console.error('[Get Connections Error]', err);
    res.status(500).json({ error: 'Failed to load connections.' });
  }
});

router.post('/request', async (req: AuthRequest, res: Response) => {
  try {
    const requesterId = req.user!.id;
    const recipientId = typeof req.body?.recipientId === 'string' ? req.body.recipientId : '';

    if (!recipientId || recipientId === requesterId) {
      res.status(400).json({ error: 'Invalid recipient student.' });
      return;
    }

    const recipient = await User.findById(recipientId).select('role isSuspended name');
    if (!recipient || recipient.role !== 'student' || recipient.isSuspended) {
      res.status(404).json({ error: 'Target student account not found.' });
      return;
    }

    const existing = await Connection.findOne({
      $or: [
        { requesterId, recipientId },
        { requesterId: recipientId, recipientId: requesterId },
      ],
    });

    if (existing) {
      if (existing.status === 'accepted') {
        res.status(409).json({ error: 'You are already connected with this student.' });
        return;
      }
      if (existing.status === 'pending') {
        res.status(409).json({ error: 'A connection request is already pending between you.' });
        return;
      }
      // Re-open rejected request cleanly
      existing.requesterId = requesterId as unknown as typeof existing.requesterId;
      existing.recipientId = recipientId as unknown as typeof existing.recipientId;
      existing.status = 'pending';
      await existing.save();

      await createNotification({
        userId: recipientId,
        type: 'connection',
        title: `${req.user!.name} sent a connection request`,
        message: 'View your pending requests to accept or decline.',
        link: '/app/connections',
      });

      res.status(201).json({ connection: existing });
      return;
    }

    const connection = await Connection.create({
      requesterId,
      recipientId,
      status: 'pending',
    });

    await createNotification({
      userId: recipientId,
      type: 'connection',
      title: `${req.user!.name} wants to connect`,
      message: 'Check your shared interests and respond in Connections.',
      link: '/app/connections',
    });

    res.status(201).json({ connection });
  } catch (err) {
    console.error('[Connection Request Error]', err);
    res.status(500).json({ error: 'Failed to send connection request.' });
  }
});

router.patch('/:id/accept', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const conn = await Connection.findById(req.params.id);
    if (!conn || conn.recipientId.toString() !== userId) {
      res.status(404).json({ error: 'Connection request not found.' });
      return;
    }

    if (conn.status !== 'pending') {
      res.status(400).json({ error: 'Connection request is not pending.' });
      return;
    }

    conn.status = 'accepted';
    await conn.save();

    await createNotification({
      userId: conn.requesterId,
      type: 'connection',
      title: `${req.user!.name} accepted your connection request`,
      message: 'You are now connected on CampusX.',
      link: '/app/connections',
    });

    res.json({ connection: conn });
  } catch (err) {
    console.error('[Accept Connection Error]', err);
    res.status(500).json({ error: 'Failed to accept connection request.' });
  }
});

router.patch('/:id/reject', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const conn = await Connection.findById(req.params.id);
    if (!conn || conn.recipientId.toString() !== userId) {
      res.status(404).json({ error: 'Connection request not found.' });
      return;
    }

    conn.status = 'rejected';
    await conn.save();

    res.json({ rejected: true });
  } catch (err) {
    console.error('[Reject Connection Error]', err);
    res.status(500).json({ error: 'Failed to reject connection request.' });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const conn = await Connection.findById(req.params.id);
    if (!conn) {
      res.status(404).json({ error: 'Connection not found.' });
      return;
    }

    if (conn.requesterId.toString() !== userId && conn.recipientId.toString() !== userId) {
      res.status(403).json({ error: 'You cannot modify this connection.' });
      return;
    }

    await conn.deleteOne();
    res.json({ deleted: true });
  } catch (err) {
    console.error('[Delete Connection Error]', err);
    res.status(500).json({ error: 'Failed to remove connection.' });
  }
});

export default router;
