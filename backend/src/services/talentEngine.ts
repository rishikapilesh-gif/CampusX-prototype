import { EXPLORATORY_CATEGORIES } from '../constants/domain.js';

export interface TalentOption {
  text: string;
  categories: Record<string, number>;
  interests: Record<string, number>;
}

export interface TalentQuestion {
  index: number;
  prompt: string;
  options: TalentOption[];
}

const INTEREST_METADATA: Record<
  string,
  { skills: string[]; activities: string[]; club: string }
> = {
  'AI and Machine Learning': {
    skills: ['Python', 'Machine Learning', 'Data Analysis'],
    activities: ['Join an AI/ML reading circle', 'Train a starter classifier on a public dataset'],
    club: 'AI & Data Science Club',
  },
  Programming: {
    skills: ['Python', 'C++', 'JavaScript'],
    activities: ['Solve weekly coding challenges', 'Contribute to a campus open-source tool'],
    club: 'Coding & Algorithms Circle',
  },
  'Web Development': {
    skills: ['HTML/CSS', 'JavaScript', 'React'],
    activities: ['Build and deploy a personal portfolio site', 'Create a small campus utility web app'],
    club: 'Web & Open Source Guild',
  },
  Robotics: {
    skills: ['C++', 'Arduino / ROS', 'Embedded Systems'],
    activities: ['Attend an open build night', 'Prototype a sensor-driven line-follower bot'],
    club: 'Robotics & Automation Club',
  },
  Electronics: {
    skills: ['Embedded Systems', 'Arduino / ROS', 'C++'],
    activities: ['Build a microcontroller sensor circuit', 'Join an IoT hardware prototyping sprint'],
    club: 'Embedded & IoT Lab Guild',
  },
  Design: {
    skills: ['Figma', 'UI/UX Design', 'Teamwork'],
    activities: ['Redesign an everyday campus workflow screen', 'Enter a UI/UX design sprint'],
    club: 'Design & HCI Guild',
  },
  Photography: {
    skills: ['Photography', 'Video Editing'],
    activities: ['Join a morning campus photo walk', 'Document a student fest from start to finish'],
    club: 'Lens & Visual Arts Society',
  },
  'Film and Media': {
    skills: ['Video Editing', 'Photography', 'Writing'],
    activities: ['Join a campus short-film crew', 'Produce a 60-second documentary story'],
    club: 'Film & Media Collective',
  },
  Entrepreneurship: {
    skills: ['Public Speaking', 'Leadership', 'Financial Modeling'],
    activities: ['Pitch a problem-solution concept at E-Cell', 'Run a 1-week student discovery interview'],
    club: 'Entrepreneurship Cell (E-Cell)',
  },
  Finance: {
    skills: ['Financial Modeling', 'Data Analysis', 'Leadership'],
    activities: ['Join a paper-trading simulation', 'Attend a personal finance and markets workshop'],
    club: 'Finance & Analytics Forum',
  },
  Research: {
    skills: ['Writing', 'Data Analysis', 'Python'],
    activities: ['Shadow a department research lab', 'Summarize one peer-reviewed paper per week'],
    club: 'Undergraduate Research Forum',
  },
  Sustainability: {
    skills: ['Data Analysis', 'Teamwork', 'Leadership'],
    activities: ['Join a campus green audit or clean-up drive', 'Track energy or water conservation ideas'],
    club: 'Eco & Sustainability Cell',
  },
  'Social Impact': {
    skills: ['Leadership', 'Teamwork', 'Public Speaking'],
    activities: ['Volunteer at a local community learning camp', 'Coordinate a student awareness initiative'],
    club: 'NSS & Community Impact Unit',
  },
  'Public Speaking': {
    skills: ['Public Speaking', 'Writing', 'Leadership'],
    activities: ['Deliver a 3-minute lightning talk', 'Host or moderate a club seminar'],
    club: 'Toastmasters & Debate Chapter',
  },
  Sports: {
    skills: ['Teamwork', 'Leadership'],
    activities: ['Join an inter-department sports practice', 'Help organize an intramural tournament'],
    club: 'Campus Athletics & Sports Club',
  },
  Music: {
    skills: ['Teamwork', 'Public Speaking'],
    activities: ['Perform or jam at an open-mic evening', 'Collaborate on sound design for student media'],
    club: 'Music & Cultural Society',
  },
  Writing: {
    skills: ['Writing', 'Public Speaking'],
    activities: ['Contribute an article to the campus newsletter', 'Write scripts for a student podcast'],
    club: 'Literary & Editorial Club',
  },
};

export const TALENT_QUESTIONS: TalentQuestion[] = [
  {
    index: 0,
    prompt: 'It is a free Saturday morning. Which activity sounds most appealing?',
    options: [
      {
        text: 'Shooting campus stories with a camera and editing visual sequences',
        categories: { Creative: 2 },
        interests: { Photography: 2, 'Film and Media': 1, Design: 1 },
      },
      {
        text: 'Building a small software app, circuit, or robot prototype',
        categories: { Technical: 2 },
        interests: { Programming: 2, 'Web Development': 1, Robotics: 1 },
      },
      {
        text: 'Organizing a neighborhood clean-up or community teaching drive',
        categories: { Impact: 2, Leadership: 1 },
        interests: { 'Social Impact': 2, Sustainability: 1 },
      },
      {
        text: 'Brainstorming and pitching a startup idea with friends',
        categories: { Leadership: 2 },
        interests: { Entrepreneurship: 2, Finance: 1, 'Public Speaking': 1 },
      },
    ],
  },
  {
    index: 1,
    prompt: 'Which kind of challenge would you genuinely enjoy tackling?',
    options: [
      {
        text: 'Finding patterns in messy data to answer a real question',
        categories: { Analytical: 2 },
        interests: { 'AI and Machine Learning': 2, Research: 1, Finance: 1 },
      },
      {
        text: 'Designing an interface so clear that anyone can use it effortlessly',
        categories: { Creative: 1, Technical: 1 },
        interests: { Design: 2, 'Web Development': 1 },
      },
      {
        text: 'Measuring how our campus could reduce energy or water waste',
        categories: { Impact: 2, Analytical: 1 },
        interests: { Sustainability: 2, Research: 1 },
      },
      {
        text: 'Wiring sensors and microcontrollers to automate an everyday task',
        categories: { Technical: 2, Analytical: 1 },
        interests: { Electronics: 2, Robotics: 1, Programming: 1 },
      },
    ],
  },
  {
    index: 2,
    prompt: 'In a team project, which role do you naturally gravitate toward?',
    options: [
      {
        text: 'Coordinating milestones, dividing tasks, and keeping momentum up',
        categories: { Leadership: 2, Social: 1 },
        interests: { Entrepreneurship: 1, Finance: 1, Sports: 1 },
      },
      {
        text: 'Diving into the core engineering or coding implementation',
        categories: { Technical: 2 },
        interests: { Programming: 2, 'AI and Machine Learning': 1, Robotics: 1 },
      },
      {
        text: 'Crafting the narrative, slides, and final presentation',
        categories: { Creative: 1, Social: 1 },
        interests: { Design: 1, 'Public Speaking': 2, Writing: 1 },
      },
      {
        text: 'Talking to users and understanding what people actually need',
        categories: { Social: 2, Analytical: 1 },
        interests: { Research: 1, 'Social Impact': 2, Writing: 1 },
      },
    ],
  },
  {
    index: 3,
    prompt: 'Which hands-on workshop would you sign up for without hesitation?',
    options: [
      {
        text: 'Visual storytelling, cinematography, and editing fundamentals',
        categories: { Creative: 2 },
        interests: { 'Film and Media': 2, Photography: 1, Writing: 1 },
      },
      {
        text: 'Hardware hacking with microcontrollers and autonomous bots',
        categories: { Technical: 2 },
        interests: { Robotics: 2, Electronics: 2 },
      },
      {
        text: 'Financial modeling, markets, and startup unit economics',
        categories: { Analytical: 1, Leadership: 1 },
        interests: { Finance: 2, Entrepreneurship: 1 },
      },
      {
        text: 'Stage presence, debate, and persuasive speaking',
        categories: { Social: 2, Leadership: 1 },
        interests: { 'Public Speaking': 2, Writing: 1 },
      },
    ],
  },
  {
    index: 4,
    prompt: 'How do you prefer to recharge after a busy week of classes?',
    options: [
      {
        text: 'Playing or jamming music, or attending a cultural showcase',
        categories: { Creative: 2, Social: 1 },
        interests: { Music: 2, 'Film and Media': 1 },
      },
      {
        text: 'Playing team sports or outdoor athletic activities',
        categories: { Social: 2, Leadership: 1 },
        interests: { Sports: 2, 'Social Impact': 1 },
      },
      {
        text: 'Reading essays, journaling, or exploring deep research topics',
        categories: { Analytical: 1, Creative: 1 },
        interests: { Writing: 2, Research: 1 },
      },
      {
        text: 'Volunteering outdoors for a local environmental or civic cause',
        categories: { Impact: 2 },
        interests: { Sustainability: 2, 'Social Impact': 2 },
      },
    ],
  },
  {
    index: 5,
    prompt: 'Which milestone would make you proudest this academic year?',
    options: [
      {
        text: 'Co-authoring a research paper or presenting at a technical symposium',
        categories: { Analytical: 2 },
        interests: { Research: 2, 'AI and Machine Learning': 1 },
      },
      {
        text: 'Winning a design, photography, or short-film recognition',
        categories: { Creative: 2 },
        interests: { Design: 1, Photography: 1, 'Film and Media': 1 },
      },
      {
        text: 'Shipping a working web product or launching a student venture',
        categories: { Leadership: 2, Technical: 1 },
        interests: { 'Web Development': 2, Entrepreneurship: 2 },
      },
      {
        text: 'Leading a volunteering initiative that tangibly helps local communities',
        categories: { Impact: 2, Social: 1 },
        interests: { 'Social Impact': 2, Sustainability: 1 },
      },
    ],
  },
  {
    index: 6,
    prompt: 'At a major college festival, where would we most likely find you?',
    options: [
      {
        text: 'On stage hosting, anchoring, or competing in a debate',
        categories: { Social: 2, Leadership: 1 },
        interests: { 'Public Speaking': 2, Music: 1 },
      },
      {
        text: 'Running live audio, visuals, and photography coverage',
        categories: { Creative: 1, Technical: 1 },
        interests: { Photography: 2, 'Film and Media': 1, Music: 1 },
      },
      {
        text: 'Demoing a live software or hardware build at the tech pavilion',
        categories: { Technical: 2 },
        interests: { Programming: 1, Robotics: 1, Electronics: 1, 'Web Development': 1 },
      },
      {
        text: 'Managing team logistics, sponsorships, and event operations',
        categories: { Leadership: 2, Analytical: 1 },
        interests: { Entrepreneurship: 1, Finance: 1, Sports: 1 },
      },
    ],
  },
  {
    index: 7,
    prompt: 'How do you approach numbers, logic, and structured experiments?',
    options: [
      {
        text: 'I enjoy diving deep into math, models, and quantitative analysis',
        categories: { Analytical: 2 },
        interests: { 'AI and Machine Learning': 2, Finance: 2, Research: 1 },
      },
      {
        text: 'I enjoy logic most when building real apps, circuits, or systems',
        categories: { Technical: 2, Analytical: 1 },
        interests: { Programming: 2, 'Web Development': 1, Electronics: 1 },
      },
      {
        text: 'I prefer expressing ideas through visuals, music, or storytelling',
        categories: { Creative: 2 },
        interests: { Design: 2, Writing: 1, Music: 1 },
      },
      {
        text: 'I care most when data and action solve real human or community problems',
        categories: { Impact: 1, Social: 1 },
        interests: { 'Social Impact': 2, Sustainability: 1, Sports: 1 },
      },
    ],
  },
];

export function evaluateTalentQuiz(answers: number[], existingInterests: string[], existingSkills: string[]) {
  const scores: Record<string, number> = Object.fromEntries(EXPLORATORY_CATEGORIES.map((c) => [c, 0]));
  const maxScores: Record<string, number> = Object.fromEntries(EXPLORATORY_CATEGORIES.map((c) => [c, 0]));
  const interestTotals: Record<string, number> = {};
  const interestReasons: Record<string, { questionNumber: number; choiceText: string }[]> = {};

  TALENT_QUESTIONS.forEach((question, qIndex) => {
    for (const cat of EXPLORATORY_CATEGORIES) {
      maxScores[cat] += Math.max(...question.options.map((opt) => opt.categories[cat] || 0));
    }
    const chosen = question.options[answers[qIndex]];
    if (!chosen) return;

    for (const [cat, pts] of Object.entries(chosen.categories)) {
      scores[cat] = (scores[cat] || 0) + pts;
    }
    for (const [interest, pts] of Object.entries(chosen.interests)) {
      interestTotals[interest] = (interestTotals[interest] || 0) + pts;
      if (!interestReasons[interest]) interestReasons[interest] = [];
      interestReasons[interest].push({
        questionNumber: qIndex + 1,
        choiceText: chosen.text,
      });
    }
  });

  const categoryScores = EXPLORATORY_CATEGORIES.map((category) => {
    const score = scores[category] || 0;
    const maxScore = maxScores[category] || 1;
    return {
      category,
      score,
      maxScore,
      percentage: Math.round((score / maxScore) * 100),
    };
  });

  const topCategories = [...categoryScores]
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 3)
    .map((c) => c.category);

  const sortedInterests = Object.entries(interestTotals)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6);

  const maxInterestVal = sortedInterests[0]?.[1] || 1;
  const existingSet = new Set(existingInterests.map((i) => i.toLowerCase()));
  const existingSkillSet = new Set(existingSkills.map((s) => s.toLowerCase()));

  const suggestedInterests = sortedInterests.map(([interest, val]) => ({
    interest,
    percentage: Math.round((val / maxInterestVal) * 100),
    alreadyInProfile: existingSet.has(interest.toLowerCase()),
    reasons: interestReasons[interest] || [],
  }));

  const suggestedSkills = Array.from(
    new Set(
      suggestedInterests.flatMap((item) => INTEREST_METADATA[item.interest]?.skills || [])
    )
  )
    .filter((sk) => !existingSkillSet.has(sk.toLowerCase()))
    .slice(0, 6);

  const suggestedClubs = Array.from(
    new Set(
      suggestedInterests
        .slice(0, 5)
        .map((item) => INTEREST_METADATA[item.interest]?.club)
        .filter(Boolean) as string[]
    )
  );

  const suggestedActivities = suggestedInterests
    .slice(0, 4)
    .flatMap((item) =>
      (INTEREST_METADATA[item.interest]?.activities || []).map((activity) => ({
        activity,
        fromInterest: item.interest,
      }))
    )
    .slice(0, 6);

  return {
    categoryScores,
    topCategories,
    suggestedInterests,
    suggestedSkills,
    suggestedClubs,
    suggestedActivities,
  };
}
