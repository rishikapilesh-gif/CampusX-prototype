import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { Opportunity } from '../models/Opportunity.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { Registration } from '../models/Registration.js';
import { calculateRecommendationScore } from '../services/recommendationEngine.js';
import { buildOpenStreetMapUrl, haversineDistanceKm } from '../services/geoService.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();

// Public preview endpoint for Landing Page transparent engine demo (uses real scoring logic on approved listings)
router.post('/preview-score', async (req, res: Response) => {
  try {
    const interests = Array.isArray(req.body?.interests) ? req.body.interests.slice(0, 10) : [];
    const careerGoal = typeof req.body?.careerGoal === 'string' ? req.body.careerGoal : '';

    const opportunities = await Opportunity.find({ approvalStatus: 'approved', status: 'open' })
      .sort({ date: 1 })
      .lean();

    const scored = opportunities
      .map((opp) => ({
        id: opp._id.toString(),
        title: opp.title,
        category: opp.category,
        organizerName: opp.organizerName,
        mode: opp.mode,
        date: opp.date,
        recommendation: calculateRecommendationScore(opp, {
          interests,
          skills: [],
          careerGoal,
          preferredCategories: [],
          availableDays: [],
          experienceLevel: 'Beginner',
        }),
      }))
      .sort((a, b) => b.recommendation.overallScore - a.recommendation.overallScore)
      .slice(0, 3);

    res.json({ previews: scored });
  } catch (err) {
    console.error('[Preview Score Error]', err);
    res.status(500).json({ error: 'Failed to calculate preview recommendations.' });
  }
});

router.use(authenticate);

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const {
      q = '',
      category = '',
      skill = '',
      date = 'any',
      mode = 'any',
      saved = 'false',
      hideFull = 'false',
      sort = 'match',
    } = req.query as Record<string, string>;

    const filter: Record<string, unknown> = {
      approvalStatus: 'approved',
      status: { $ne: 'cancelled' },
    };

    if (category && category !== 'All') filter.category = category;
    if (skill) filter.requiredSkills = skill;
    if (mode && mode !== 'any') filter.mode = mode;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (date === 'today') {
      const endOfToday = new Date(startOfToday.getTime() + 86400000);
      filter.date = { $gte: startOfToday, $lt: endOfToday };
    } else if (date === 'week') {
      const endWeek = new Date(startOfToday.getTime() + 7 * 86400000);
      filter.date = { $gte: startOfToday, $lte: endWeek };
    } else if (date === 'month') {
      const endMonth = new Date(startOfToday.getTime() + 31 * 86400000);
      filter.date = { $gte: startOfToday, $lte: endMonth };
    }

    const opportunities = await Opportunity.find(filter).sort({ date: 1 }).lean();

    let studentProfile = null;
    let savedSet = new Set<string>();
    const regMap = new Map<string, string>();

    if (req.user!.role === 'student') {
      studentProfile = await StudentProfile.findOne({ userId: req.user!.id }).lean();
      savedSet = new Set((studentProfile?.savedOpportunities || []).map((id) => id.toString()));
      const regs = await Registration.find({
        studentId: req.user!.id,
        status: { $ne: 'cancelled' },
      }).lean();
      for (const r of regs) {
        regMap.set(r.opportunityId.toString(), r.status);
      }
    }

    const needle = q.trim().toLowerCase();
    let results = opportunities
      .filter((opp) => {
        if (needle) {
          const text = `${opp.title} ${opp.description} ${opp.organizerName} ${opp.category} ${opp.tags.join(
            ' '
          )} ${opp.requiredSkills.join(' ')} ${opp.venue} ${opp.city}`.toLowerCase();
          if (!text.includes(needle)) return false;
        }
        const idStr = opp._id.toString();
        if (saved === 'true' && !savedSet.has(idStr)) return false;
        if (hideFull === 'true' && opp.totalSeats - opp.registeredCount <= 0) return false;
        return true;
      })
      .map((opp) => {
        const idStr = opp._id.toString();
        const recommendation = studentProfile
          ? calculateRecommendationScore(opp, studentProfile)
          : null;
        return {
          ...opp,
          id: idStr,
          availableSeats: Math.max(0, opp.totalSeats - opp.registeredCount),
          isSaved: savedSet.has(idStr),
          registrationStatus: regMap.get(idStr) || null,
          recommendation,
        };
      });

    if (sort === 'soon') {
      results.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else if (sort === 'deadline') {
      results.sort(
        (a, b) =>
          new Date(a.registrationDeadline).getTime() - new Date(b.registrationDeadline).getTime()
      );
    } else if (sort === 'seats') {
      results.sort((a, b) => a.availableSeats - b.availableSeats);
    } else if (studentProfile) {
      results.sort(
        (a, b) =>
          (b.recommendation?.overallScore || 0) - (a.recommendation?.overallScore || 0) ||
          new Date(a.date).getTime() - new Date(b.date).getTime()
      );
    }

    res.json({ opportunities: results });
  } catch (err) {
    console.error('[Opportunities List Error]', err);
    res.status(500).json({ error: 'Failed to load opportunities.' });
  }
});

router.get('/nearby', async (req: AuthRequest, res: Response) => {
  try {
    const { lat, lng, radius = '25', city = '', category = '', q = '' } = req.query as Record<
      string,
      string
    >;

    const parsedLat = lat !== undefined && lat !== '' ? Number(lat) : null;
    const parsedLng = lng !== undefined && lng !== '' ? Number(lng) : null;
    const hasUserCoords =
      parsedLat !== null &&
      parsedLng !== null &&
      !Number.isNaN(parsedLat) &&
      !Number.isNaN(parsedLng);
    const maxRadius = Number(radius) || 25;

    const filter: Record<string, unknown> = {
      approvalStatus: 'approved',
      status: 'open',
      mode: { $in: ['On-Campus', 'Nearby'] },
    };
    if (category && category !== 'All') filter.category = category;
    if (city) filter.city = new RegExp(city.trim(), 'i');

    const opps = await Opportunity.find(filter).sort({ date: 1 }).lean();
    const studentProfile =
      req.user!.role === 'student'
        ? await StudentProfile.findOne({ userId: req.user!.id }).lean()
        : null;

    const needle = q.trim().toLowerCase();
    const items = opps
      .filter((opp) => {
        if (!needle) return true;
        return `${opp.title} ${opp.address} ${opp.venue} ${opp.city} ${opp.organizerName}`
          .toLowerCase()
          .includes(needle);
      })
      .map((opp) => {
        const hasOppCoords =
          typeof opp.coordinates?.lat === 'number' && typeof opp.coordinates?.lng === 'number';
        const distanceKm =
          hasUserCoords && hasOppCoords
            ? haversineDistanceKm(
                parsedLat!,
                parsedLng!,
                opp.coordinates!.lat!,
                opp.coordinates!.lng!
              )
            : null;
        return {
          ...opp,
          id: opp._id.toString(),
          availableSeats: Math.max(0, opp.totalSeats - opp.registeredCount),
          distanceKm,
          openStreetMapUrl: hasOppCoords
            ? buildOpenStreetMapUrl(opp.coordinates!.lat!, opp.coordinates!.lng!)
            : null,
          recommendation: studentProfile ? calculateRecommendationScore(opp, studentProfile) : null,
        };
      })
      .filter((item) => {
        if (hasUserCoords && item.distanceKm !== null) {
          return item.distanceKm <= maxRadius;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.distanceKm !== null && b.distanceKm !== null) {
          return a.distanceKm - b.distanceKm;
        }
        if (a.distanceKm !== null) return -1;
        if (b.distanceKm !== null) return 1;
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      });

    res.json({
      hasUserCoords,
      opportunities: items,
    });
  } catch (err) {
    console.error('[Nearby Error]', err);
    res.status(500).json({ error: 'Failed to load nearby opportunities.' });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const opp = await Opportunity.findById(req.params.id).lean();
    if (!opp) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }

    // Students can only view approved opportunities unless they are the organizer or admin
    if (
      opp.approvalStatus !== 'approved' &&
      req.user!.role === 'student'
    ) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }

    let recommendation = null;
    let isSaved = false;
    let registrationStatus: string | null = null;

    if (req.user!.role === 'student') {
      const studentProfile = await StudentProfile.findOne({ userId: req.user!.id }).lean();
      if (studentProfile) {
        recommendation = calculateRecommendationScore(opp, studentProfile);
        isSaved = (studentProfile.savedOpportunities || []).some(
          (sid) => sid.toString() === opp._id.toString()
        );
      }
      const reg = await Registration.findOne({
        opportunityId: opp._id,
        studentId: req.user!.id,
      }).lean();
      if (reg && reg.status !== 'cancelled') {
        registrationStatus = reg.status;
      }
    }

    const others = await Opportunity.find({
      _id: { $ne: opp._id },
      approvalStatus: 'approved',
      status: 'open',
    }).lean();

    const similar = others
      .map((other) => {
        const tagMatches = other.tags.filter((t) => opp.tags.includes(t)).length * 2;
        const catMatch = other.category === opp.category ? 2 : 0;
        const skillMatches = other.requiredSkills.filter((s) =>
          opp.requiredSkills.includes(s)
        ).length;
        return { other, similarity: tagMatches + catMatch + skillMatches };
      })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3)
      .map((item) => ({
        ...item.other,
        id: item.other._id.toString(),
        availableSeats: Math.max(0, item.other.totalSeats - item.other.registeredCount),
      }));

    const hasOppCoords =
      typeof opp.coordinates?.lat === 'number' && typeof opp.coordinates?.lng === 'number';

    res.json({
      opportunity: {
        ...opp,
        id: opp._id.toString(),
        availableSeats: Math.max(0, opp.totalSeats - opp.registeredCount),
        isSaved,
        registrationStatus,
        recommendation,
        openStreetMapUrl: hasOppCoords
          ? buildOpenStreetMapUrl(opp.coordinates!.lat!, opp.coordinates!.lng!)
          : null,
      },
      similarOpportunities: similar,
    });
  } catch (err) {
    console.error('[Opportunity Detail Error]', err);
    res.status(500).json({ error: 'Failed to load opportunity details.' });
  }
});

router.post('/:id/save', authorize('student'), async (req: AuthRequest, res: Response) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp || opp.approvalStatus !== 'approved') {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }

    const profile = await StudentProfile.findOne({ userId: req.user!.id });
    if (!profile) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const exists = profile.savedOpportunities.some((id) => id.toString() === opp._id.toString());
    if (exists) {
      profile.savedOpportunities = profile.savedOpportunities.filter(
        (id) => id.toString() !== opp._id.toString()
      );
    } else {
      profile.savedOpportunities.push(opp._id);
    }
    await profile.save();

    res.json({ saved: !exists });
  } catch (err) {
    console.error('[Save Toggle Error]', err);
    res.status(500).json({ error: 'Failed to update saved opportunity.' });
  }
});

router.post('/:id/register', authorize('student'), async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user!.id;
    const opp = await Opportunity.findById(req.params.id);

    if (!opp || opp.approvalStatus !== 'approved' || opp.status !== 'open') {
      res.status(404).json({ error: 'Opportunity is not open for registration.' });
      return;
    }

    const now = new Date();
    const deadlineEnd = new Date(opp.registrationDeadline);
    deadlineEnd.setHours(23, 59, 59, 999);
    if (now > deadlineEnd) {
      res.status(400).json({ error: 'Registration deadline has passed.' });
      return;
    }

    const existingReg = await Registration.findOne({
      opportunityId: opp._id,
      studentId,
    });

    if (existingReg) {
      if (existingReg.status === 'removed') {
        res.status(403).json({ error: 'Your registration was removed by the organizer.' });
        return;
      }
      if (existingReg.status !== 'cancelled') {
        res.status(409).json({ error: 'You are already registered for this opportunity.' });
        return;
      }
    }

    // Atomic seat increment check to prevent overbooking
    const updatedOpp = await Opportunity.findOneAndUpdate(
      {
        _id: opp._id,
        $expr: { $lt: ['$registeredCount', '$totalSeats'] },
      },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );

    if (!updatedOpp) {
      res.status(400).json({ error: 'No seats remaining for this opportunity.' });
      return;
    }

    let registration;
    if (existingReg && existingReg.status === 'cancelled') {
      existingReg.status = 'registered';
      registration = await existingReg.save();
    } else {
      registration = await Registration.create({
        opportunityId: opp._id,
        studentId,
        status: 'registered',
      });
    }

    await Promise.all([
      createNotification({
        userId: studentId,
        type: 'registration',
        title: `Registered: ${opp.title}`,
        message: `Your spot is reserved for ${new Date(opp.date).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
        })} at ${opp.time} (${opp.venue}).`,
        link: `/app/opportunities/${opp._id.toString()}`,
      }),
      createNotification({
        userId: opp.organizerId,
        type: 'registration',
        title: `New registration: ${opp.title}`,
        message: `${req.user!.name} registered (${updatedOpp.registeredCount}/${updatedOpp.totalSeats} seats filled).`,
        link: `/app/organizer`,
      }),
    ]);

    res.status(201).json({
      registration,
      availableSeats: Math.max(0, updatedOpp.totalSeats - updatedOpp.registeredCount),
    });
  } catch (err) {
    console.error('[Register Opportunity Error]', err);
    res.status(500).json({ error: 'Failed to register for opportunity.' });
  }
});

router.delete('/:id/register', authorize('student'), async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user!.id;
    const reg = await Registration.findOne({
      opportunityId: req.params.id,
      studentId,
    });

    if (!reg || reg.status === 'cancelled') {
      res.status(404).json({ error: 'Active registration not found.' });
      return;
    }

    if (reg.status === 'attended') {
      res.status(400).json({ error: 'Cannot cancel a registration already marked as attended.' });
      return;
    }

    if (reg.status === 'removed') {
      res.status(400).json({ error: 'This registration was removed by the organizer.' });
      return;
    }

    reg.status = 'cancelled';
    await reg.save();

    const updatedOpp = await Opportunity.findOneAndUpdate(
      { _id: req.params.id, registeredCount: { $gt: 0 } },
      { $inc: { registeredCount: -1 } },
      { new: true }
    );

    res.json({
      cancelled: true,
      availableSeats: updatedOpp ? Math.max(0, updatedOpp.totalSeats - updatedOpp.registeredCount) : 0,
    });
  } catch (err) {
    console.error('[Cancel Registration Error]', err);
    res.status(500).json({ error: 'Failed to cancel registration.' });
  }
});

export default router;
