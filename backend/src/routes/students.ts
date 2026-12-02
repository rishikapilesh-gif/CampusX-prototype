import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { studentProfileSchema } from '../validators/schemas.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { User } from '../models/User.js';
import { Opportunity } from '../models/Opportunity.js';
import { Registration } from '../models/Registration.js';
import { Connection } from '../models/Connection.js';
import { Project } from '../models/Project.js';
import { Achievement } from '../models/Achievement.js';
import { Notification } from '../models/Notification.js';
import { TalentAssessment } from '../models/TalentAssessment.js';
import { calculateRecommendationScore } from '../services/recommendationEngine.js';
import { createNotification } from '../services/notificationService.js';
import { computeProfileCompletion } from './auth.js';

const router = Router();

router.use(authenticate, authorize('student'));

router.put('/onboarding', validateBody(studentProfileSchema), async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const data = req.body;

    const profile = await StudentProfile.findOneAndUpdate(
      { userId },
      {
        $set: {
          ...data,
          onboarded: true,
        },
      },
      { new: true, upsert: true }
    );

    await User.findByIdAndUpdate(userId, { name: data.fullName });

    // Generate notification highlighting top recommendation
    const opportunities = await Opportunity.find({ approvalStatus: 'approved', status: 'open' }).lean();
    if (opportunities.length > 0) {
      const top = opportunities
        .map((opp) => ({ opp, rec: calculateRecommendationScore(opp, profile) }))
        .sort((a, b) => b.rec.overallScore - a.rec.overallScore)[0];
      if (top) {
        await createNotification({
          userId,
          type: 'opportunity',
          title: `Top match ready: ${top.opp.title}`,
          message: `${top.rec.overallScore}% match — ${top.rec.explanation}`,
          link: `/app/opportunities/${top.opp._id.toString()}`,
          dedupeKey: `onboard-match-${top.opp._id.toString()}`,
        });
      }
    }

    res.json({
      profile,
      profileCompletion: computeProfileCompletion(profile),
    });
  } catch (err) {
    console.error('[Onboarding Error]', err);
    res.status(500).json({ error: 'Failed to save onboarding details.' });
  }
});

router.put('/profile', validateBody(studentProfileSchema), async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const data = req.body;

    const profile = await StudentProfile.findOneAndUpdate(
      { userId },
      { $set: data },
      { new: true }
    );

    if (!profile) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    await User.findByIdAndUpdate(userId, { name: data.fullName });

    res.json({
      profile,
      profileCompletion: computeProfileCompletion(profile),
    });
  } catch (err) {
    console.error('[Profile Update Error]', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

router.get('/dashboard', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const profile = await StudentProfile.findOne({ userId }).lean();
    if (!profile) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const [
      approvedOpps,
      registrations,
      connectionsCount,
      projectsCount,
      achievements,
      recentNotifications,
      talentAssessment,
    ] = await Promise.all([
      Opportunity.find({ approvalStatus: 'approved', status: 'open' }).lean(),
      Registration.find({ studentId: userId, status: { $nin: ['cancelled', 'removed'] } })
        .populate('opportunityId')
        .sort({ createdAt: -1 })
        .lean(),
      Connection.countDocuments({
        $or: [
          { requesterId: userId, status: 'accepted' },
          { recipientId: userId, status: 'accepted' },
        ],
      }),
      Project.countDocuments({
        $or: [{ ownerId: userId }, { 'members.userId': userId }],
      }),
      Achievement.find({ studentId: userId }).lean(),
      Notification.find({ userId }).sort({ createdAt: -1 }).limit(5).lean(),
      TalentAssessment.findOne({ studentId: userId }).lean(),
    ]);

    const regMap = new Map(
      registrations
        .filter((r) => r.opportunityId)
        .map((r) => [(r.opportunityId as { _id: { toString(): string } })._id.toString(), r.status])
    );
    const savedSet = new Set((profile.savedOpportunities || []).map((id) => id.toString()));

    const scored = approvedOpps
      .map((opp) => ({
        ...opp,
        id: opp._id.toString(),
        availableSeats: Math.max(0, opp.totalSeats - opp.registeredCount),
        recommendation: calculateRecommendationScore(opp, profile),
        isSaved: savedSet.has(opp._id.toString()),
        registrationStatus: regMap.get(opp._id.toString()) || null,
      }))
      .sort((a, b) => b.recommendation.overallScore - a.recommendation.overallScore);

    const recommendedOpportunities = scored.slice(0, 4);
    const savedOpportunities = scored.filter((o) => o.isSaved).slice(0, 4);

    const now = new Date();
    const upcomingEvents = registrations
      .filter((r) => {
        const opp = r.opportunityId as unknown as { date?: Date } | null;
        return opp?.date && new Date(opp.date) >= new Date(new Date(now).setHours(0, 0, 0, 0));
      })
      .map((r) => ({
        registrationId: r._id.toString(),
        status: r.status,
        opportunity: r.opportunityId,
      }))
      .slice(0, 5);

    const volunteeringHours = achievements
      .filter((a) => a.category === 'Volunteering')
      .reduce((sum, a) => sum + (a.hours || 0), 0);

    const topSlice = scored.slice(0, 5);
    const avgTopMatch =
      topSlice.length > 0
        ? Math.round(topSlice.reduce((s, item) => s + item.recommendation.overallScore, 0) / topSlice.length)
        : 0;

    res.json({
      profile,
      profileCompletion: computeProfileCompletion(profile),
      recommendedOpportunities,
      upcomingEvents,
      savedOpportunities,
      recentNotifications,
      talentAssessment,
      stats: {
        registrationsCount: registrations.length,
        savedCount: savedSet.size,
        connectionsCount,
        projectsCount,
        achievementsCount: achievements.length,
        attendedCount: registrations.filter((r) => r.status === 'attended').length,
        volunteeringHours,
        avgTopMatch,
      },
    });
  } catch (err) {
    console.error('[Dashboard Error]', err);
    res.status(500).json({ error: 'Failed to load student dashboard.' });
  }
});

router.get('/directory', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { q = '', department = '', interest = '', skill = '' } = req.query as Record<string, string>;

    const myProfile = await StudentProfile.findOne({ userId }).lean();
    const myInterests = new Set((myProfile?.interests || []).map((i) => i.toLowerCase()));

    const activeUsers = await User.find({ role: 'student', isSuspended: false }).select('_id isDemo').lean();
    const activeUserMap = new Map(activeUsers.map((u) => [u._id.toString(), u.isDemo]));

    const query: Record<string, unknown> = {
      userId: { $ne: userId },
      onboarded: true,
    };
    if (department) query.department = department;
    if (interest) query.interests = interest;
    if (skill) query.skills = skill;

    // Exclude private collegeEmail completely from directory projections
    const profiles = await StudentProfile.find(query)
      .select('userId fullName college department academicYear section bio skills interests careerGoal experienceLevel city avatarHue')
      .lean();

    const connections = await Connection.find({
      $or: [{ requesterId: userId }, { recipientId: userId }],
    }).lean();

    const connByOtherId = new Map<string, { id: string; status: string }>();
    for (const c of connections) {
      const reqId = c.requesterId.toString();
      const recId = c.recipientId.toString();
      if (reqId === userId) {
        connByOtherId.set(recId, {
          id: c._id.toString(),
          status: c.status === 'accepted' ? 'connected' : c.status === 'pending' ? 'pending_sent' : 'rejected',
        });
      } else {
        connByOtherId.set(reqId, {
          id: c._id.toString(),
          status: c.status === 'accepted' ? 'connected' : c.status === 'pending' ? 'pending_received' : 'rejected',
        });
      }
    }

    const needle = q.trim().toLowerCase();
    const results = profiles
      .filter((p) => activeUserMap.has(p.userId.toString()))
      .filter((p) => {
        if (!needle) return true;
        const haystack = `${p.fullName} ${p.department} ${p.bio || ''} ${p.skills.join(' ')} ${p.interests.join(' ')}`.toLowerCase();
        return haystack.includes(needle);
      })
      .map((p) => {
        const uid = p.userId.toString();
        const sharedInterests = p.interests.filter((i) => myInterests.has(i.toLowerCase()));
        const conn = connByOtherId.get(uid);
        return {
          userId: uid,
          fullName: p.fullName,
          college: p.college,
          department: p.department,
          academicYear: p.academicYear,
          bio: p.bio,
          skills: p.skills,
          interests: p.interests,
          careerGoal: p.careerGoal,
          experienceLevel: p.experienceLevel,
          city: p.city,
          avatarHue: p.avatarHue,
          isDemo: activeUserMap.get(uid) || false,
          sharedInterests,
          connectionId: conn?.id || null,
          connectionStatus: conn?.status || 'none',
        };
      })
      .sort((a, b) => b.sharedInterests.length - a.sharedInterests.length);

    res.json({ students: results });
  } catch (err) {
    console.error('[Directory Error]', err);
    res.status(500).json({ error: 'Failed to load student directory.' });
  }
});

router.get('/directory/:targetUserId', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { targetUserId } = req.params;

    const targetUser = await User.findById(targetUserId).select('role isSuspended isDemo').lean();
    if (!targetUser || targetUser.role !== 'student' || targetUser.isSuspended) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const [myProfile, targetProfile, verifiedCount, conn] = await Promise.all([
      StudentProfile.findOne({ userId }).select('interests').lean(),
      StudentProfile.findOne({ userId: targetUserId })
        .select('userId fullName college department academicYear bio skills interests careerGoal experienceLevel city avatarHue')
        .lean(),
      Achievement.countDocuments({ studentId: targetUserId, verificationStatus: 'organizer-verified' }),
      Connection.findOne({
        $or: [
          { requesterId: userId, recipientId: targetUserId },
          { requesterId: targetUserId, recipientId: userId },
        ],
      }).lean(),
    ]);

    if (!targetProfile) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const myInterests = new Set((myProfile?.interests || []).map((i) => i.toLowerCase()));
    const sharedInterests = targetProfile.interests.filter((i) => myInterests.has(i.toLowerCase()));

    let connectionStatus = 'none';
    if (conn) {
      if (conn.status === 'accepted') connectionStatus = 'connected';
      else if (conn.status === 'pending') {
        connectionStatus = conn.requesterId.toString() === userId ? 'pending_sent' : 'pending_received';
      } else {
        connectionStatus = 'rejected';
      }
    }

    res.json({
      student: {
        userId: targetProfile.userId.toString(),
        fullName: targetProfile.fullName,
        college: targetProfile.college,
        department: targetProfile.department,
        academicYear: targetProfile.academicYear,
        bio: targetProfile.bio,
        skills: targetProfile.skills,
        interests: targetProfile.interests,
        careerGoal: targetProfile.careerGoal,
        experienceLevel: targetProfile.experienceLevel,
        city: targetProfile.city,
        avatarHue: targetProfile.avatarHue,
        isDemo: targetUser.isDemo,
        sharedInterests,
        verifiedParticipations: verifiedCount,
        connectionId: conn?._id.toString() || null,
        connectionStatus,
      },
    });
  } catch (err) {
    console.error('[Student Public Profile Error]', err);
    res.status(500).json({ error: 'Failed to load student profile.' });
  }
});

export default router;
