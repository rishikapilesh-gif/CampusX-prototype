export interface StudentMatchInput {
  interests: string[];
  skills: string[];
  careerGoal?: string;
  preferredCategories: string[];
  availableDays: string[];
  experienceLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
  academicYear?: string;
}

export interface OpportunityMatchInput {
  _id?: unknown;
  id?: string;
  title: string;
  category: string;
  date: Date | string;
  mode: 'On-Campus' | 'Nearby' | 'Online';
  requiredSkills: string[];
  tags: string[];
  relevantGoals: string[];
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface FactorBreakdown {
  key: 'interest' | 'skill' | 'goal' | 'category' | 'availability' | 'experience';
  label: string;
  weightPercent: number;
  normalizedScore: number; // 0 to 1
  weightedPoints: number; // 0 to weightPercent
  maxPoints: number;
  note: string;
}

export interface RecommendationResult {
  overallScore: number; // 0 to 100
  factors: FactorBreakdown[];
  explanation: string;
  matchedInterests: string[];
  matchedSkills: string[];
}

export const RECOMMENDATION_WEIGHTS = {
  interest: 0.30,
  skill: 0.25,
  goal: 0.20,
  category: 0.10,
  availability: 0.10,
  experience: 0.05,
} as const;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const EXPERIENCE_MATRIX: Record<'Beginner' | 'Intermediate' | 'Advanced', Record<'Beginner' | 'Intermediate' | 'Advanced', number>> = {
  Beginner: { Beginner: 1.0, Intermediate: 0.55, Advanced: 0.2 },
  Intermediate: { Beginner: 0.8, Intermediate: 1.0, Advanced: 0.6 },
  Advanced: { Beginner: 0.5, Intermediate: 0.85, Advanced: 1.0 },
};

function formatList(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

export function calculateRecommendationScore(
  opportunity: OpportunityMatchInput,
  student: StudentMatchInput
): RecommendationResult {
  const studentInterests = (student.interests || []).map((s) => s.trim());
  const studentSkills = (student.skills || []).map((s) => s.trim());
  const studentCategories = (student.preferredCategories || []).map((s) => s.trim());
  const studentDays = (student.availableDays || []).map((s) => s.trim());
  const studentGoal = (student.careerGoal || '').trim();
  const studentExp: 'Beginner' | 'Intermediate' | 'Advanced' =
    student.experienceLevel ||
    (student.academicYear === 'Third Year' || student.academicYear === 'Fourth Year'
      ? 'Intermediate'
      : student.academicYear === 'Postgraduate'
      ? 'Advanced'
      : 'Beginner');

  const oppTags = opportunity.tags || [];
  const oppSkills = opportunity.requiredSkills || [];
  const oppGoals = opportunity.relevantGoals || [];

  // 1. Interest similarity (30%)
  const matchedInterests = oppTags.filter((tag) =>
    studentInterests.some((si) => si.toLowerCase() === tag.toLowerCase())
  );
  const interestNorm =
    oppTags.length > 0
      ? Math.min(1, matchedInterests.length / Math.min(2, oppTags.length))
      : 0.5;
  const interestNote =
    matchedInterests.length > 0
      ? `Matches your interests in ${formatList(matchedInterests)}`
      : oppTags.length > 0
      ? `Topics (${formatList(oppTags.slice(0, 3))}) are outside your current interest tags`
      : 'Open-topic opportunity';

  // 2. Skill relevance (25%)
  const matchedSkills = oppSkills.filter((req) =>
    studentSkills.some((ss) => ss.toLowerCase() === req.toLowerCase())
  );
  let skillNorm = 0;
  let skillNote = '';
  if (oppSkills.length === 0) {
    skillNorm = 0.8;
    skillNote = 'No specific prerequisite skills required';
  } else if (matchedSkills.length > 0) {
    skillNorm = matchedSkills.length / oppSkills.length;
    skillNote = `You have ${formatList(matchedSkills)} (${matchedSkills.length} of ${oppSkills.length} listed skills)`;
  } else if (opportunity.experienceLevel === 'Beginner') {
    skillNorm = 0.3;
    skillNote = `Beginner-friendly: learn ${formatList(oppSkills)} from scratch`;
  } else {
    skillNorm = 0;
    skillNote = `Requires ${formatList(oppSkills)} — not yet in your skill profile`;
  }

  // 3. Career-goal relevance (20%)
  const goalMatched =
    Boolean(studentGoal) &&
    oppGoals.some((g) => g.toLowerCase() === studentGoal.toLowerCase());
  const goalNorm = goalMatched ? 1 : 0;
  const goalNote = goalMatched
    ? `Directly supports your career goal: ${studentGoal}`
    : studentGoal
    ? `Not directly mapped to ${studentGoal}`
    : 'Set a career goal in your profile to unlock goal matching';

  // 4. Category preference (10%)
  const categoryMatched = studentCategories.some(
    (c) => c.toLowerCase() === opportunity.category.toLowerCase()
  );
  const categoryNorm = categoryMatched ? 1 : 0;
  const categoryNote = categoryMatched
    ? `${opportunity.category} is one of your preferred categories`
    : `${opportunity.category} is outside your selected preferred categories`;

  // 5. Availability (10%)
  const dateObj = new Date(opportunity.date);
  const weekday = Number.isNaN(dateObj.getTime()) ? '' : WEEKDAYS[dateObj.getDay()];
  let availabilityNorm = 0;
  let availabilityNote = '';
  if (opportunity.mode === 'Online') {
    availabilityNorm = 1;
    availabilityNote = 'Online format — flexible schedule compatibility';
  } else if (studentDays.length === 0) {
    availabilityNorm = 0.5;
    availabilityNote = 'Add available days in your profile for schedule scoring';
  } else if (weekday && studentDays.includes(weekday)) {
    availabilityNorm = 1;
    availabilityNote = `Scheduled on ${weekday}, which matches your availability`;
  } else {
    availabilityNorm = 0;
    availabilityNote = weekday
      ? `Scheduled on ${weekday}, outside your selected available days`
      : 'Schedule compatibility unavailable';
  }

  // 6. Experience suitability (5%)
  const expNorm = EXPERIENCE_MATRIX[studentExp]?.[opportunity.experienceLevel] ?? 0.6;
  const expNote = `${opportunity.experienceLevel} level for your ${studentExp} experience profile (${Math.round(
    expNorm * 100
  )}% suitability)`;

  const factors: FactorBreakdown[] = [
    {
      key: 'interest',
      label: 'Interest similarity',
      weightPercent: 30,
      normalizedScore: Number(interestNorm.toFixed(4)),
      weightedPoints: Number((interestNorm * 30).toFixed(1)),
      maxPoints: 30,
      note: interestNote,
    },
    {
      key: 'skill',
      label: 'Skill relevance',
      weightPercent: 25,
      normalizedScore: Number(skillNorm.toFixed(4)),
      weightedPoints: Number((skillNorm * 25).toFixed(1)),
      maxPoints: 25,
      note: skillNote,
    },
    {
      key: 'goal',
      label: 'Career-goal relevance',
      weightPercent: 20,
      normalizedScore: Number(goalNorm.toFixed(4)),
      weightedPoints: Number((goalNorm * 20).toFixed(1)),
      maxPoints: 20,
      note: goalNote,
    },
    {
      key: 'category',
      label: 'Category preference',
      weightPercent: 10,
      normalizedScore: Number(categoryNorm.toFixed(4)),
      weightedPoints: Number((categoryNorm * 10).toFixed(1)),
      maxPoints: 10,
      note: categoryNote,
    },
    {
      key: 'availability',
      label: 'Availability',
      weightPercent: 10,
      normalizedScore: Number(availabilityNorm.toFixed(4)),
      weightedPoints: Number((availabilityNorm * 10).toFixed(1)),
      maxPoints: 10,
      note: availabilityNote,
    },
    {
      key: 'experience',
      label: 'Experience suitability',
      weightPercent: 5,
      normalizedScore: Number(expNorm.toFixed(4)),
      weightedPoints: Number((expNorm * 5).toFixed(1)),
      maxPoints: 5,
      note: expNote,
    },
  ];

  const totalScore = Math.min(
    100,
    Math.max(0, Math.round(factors.reduce((sum, f) => sum + f.weightedPoints, 0)))
  );

  const reasons: string[] = [];
  if (matchedInterests.length > 0) {
    reasons.push(`you are interested in ${formatList(matchedInterests)}`);
  }
  if (matchedSkills.length > 0) {
    reasons.push(`you have ${formatList(matchedSkills)} skills`);
  }
  if (goalMatched) {
    reasons.push(`it supports your career goal of ${studentGoal}`);
  }
  if (availabilityNorm === 1 && opportunity.mode !== 'Online' && weekday) {
    reasons.push(`it runs on ${weekday}, when you are available`);
  }
  if (categoryMatched) {
    reasons.push(`you prefer ${opportunity.category.toLowerCase()} opportunities`);
  }
  if (reasons.length === 0 && expNorm >= 0.8) {
    reasons.push(`it is suitable for your ${studentExp.toLowerCase()} experience level`);
  }

  const explanation =
    reasons.length > 0
      ? `Recommended because ${formatList(reasons)}.`
      : 'Exploratory suggestion — a chance to try something outside your current profile.';

  return {
    overallScore: totalScore,
    factors,
    explanation,
    matchedInterests,
    matchedSkills,
  };
}
