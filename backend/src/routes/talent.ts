import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { talentSubmissionSchema } from '../validators/schemas.js';
import { evaluateTalentQuiz, TALENT_QUESTIONS } from '../services/talentEngine.js';
import { TalentAssessment } from '../models/TalentAssessment.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { Opportunity } from '../models/Opportunity.js';
import { calculateRecommendationScore } from '../services/recommendationEngine.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();
router.use(authenticate, authorize('student'));

const DISCLAIMER =
  'This is an exploratory self-discovery tool to spark curiosity and suggest campus activities — not a psychological test, scientific assessment, or aptitude diagnosis.';

async function getMatchingOpportunitiesForAssessment(
  suggestedInterests: { interest: string }[],
  profile: {
    interests: string[];
    skills: string[];
    careerGoal: string;
    preferredCategories: string[];
    availableDays: string[];
    experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
    academicYear: string;
  }
) {
  const topInterests = suggestedInterests.slice(0, 3).map((i) => i.interest);
  const approved = await Opportunity.find({ approvalStatus: 'approved', status: 'open' }).lean();
  return approved
    .map((opp) => {
      const interestMatches = opp.tags.filter((t) => topInterests.includes(t)).length;
      const recommendation = calculateRecommendationScore(opp, profile);
      return {
        ...opp,
        id: opp._id.toString(),
        availableSeats: Math.max(0, opp.totalSeats - opp.registeredCount),
        interestMatches,
        recommendation,
      };
    })
    .filter((item) => item.interestMatches > 0)
    .sort((a, b) => b.interestMatches - a.interestMatches || b.recommendation.overallScore - a.recommendation.overallScore)
    .slice(0, 4);
}

router.get('/questions', (_req, res: Response) => {
  res.json({
    disclaimer: DISCLAIMER,
    questions: TALENT_QUESTIONS.map((q) => ({
      index: q.index,
      prompt: q.prompt,
      options: q.options.map((o, idx) => ({ index: idx, text: o.text })),
    })),
  });
});

router.get('/assessment', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const [assessment, profile] = await Promise.all([
      TalentAssessment.findOne({ studentId: userId }).lean(),
      StudentProfile.findOne({ userId }).lean(),
    ]);

    if (!assessment) {
      res.json({ assessment: null, recommendedOpportunities: [], disclaimer: DISCLAIMER });
      return;
    }

    const recommendedOpportunities = profile
      ? await getMatchingOpportunitiesForAssessment(assessment.suggestedInterests, profile)
      : [];

    res.json({
      assessment,
      recommendedOpportunities,
      disclaimer: DISCLAIMER,
    });
  } catch (err) {
    console.error('[Get Talent Assessment Error]', err);
    res.status(500).json({ error: 'Failed to load talent assessment.' });
  }
});

router.post('/assessment', validateBody(talentSubmissionSchema), async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { answers } = req.body as { answers: number[] };

    const profile = await StudentProfile.findOne({ userId });
    if (!profile) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const result = evaluateTalentQuiz(answers, profile.interests || [], profile.skills || []);

    const assessment = await TalentAssessment.findOneAndUpdate(
      { studentId: userId },
      {
        $set: {
          studentId: userId,
          answers,
          ...result,
        },
      },
      { new: true, upsert: true }
    );

    await createNotification({
      userId,
      type: 'opportunity',
      title: 'Exploratory interest profile updated',
      message: `Top exploratory clusters: ${result.topCategories.join(', ')}. Review suggested interests and activities.`,
      link: '/app/talent',
    });

    const recommendedOpportunities = await getMatchingOpportunitiesForAssessment(
      result.suggestedInterests,
      profile
    );

    res.json({
      assessment,
      recommendedOpportunities,
      disclaimer: DISCLAIMER,
    });
  } catch (err) {
    console.error('[Submit Talent Assessment Error]', err);
    res.status(500).json({ error: 'Failed to evaluate exploratory questionnaire.' });
  }
});

router.post('/add-interest', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const interest = typeof req.body?.interest === 'string' ? req.body.interest.trim() : '';
    if (!interest) {
      res.status(400).json({ error: 'Interest is required.' });
      return;
    }

    const profile = await StudentProfile.findOne({ userId });
    if (!profile) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    if (!profile.interests.includes(interest)) {
      profile.interests.push(interest);
      await profile.save();
    }

    await TalentAssessment.updateOne(
      { studentId: userId, 'suggestedInterests.interest': interest },
      { $set: { 'suggestedInterests.$.alreadyInProfile': true } }
    );

    res.json({ interests: profile.interests });
  } catch (err) {
    console.error('[Add Interest Error]', err);
    res.status(500).json({ error: 'Failed to add interest to profile.' });
  }
});

export default router;
