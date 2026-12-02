export const INTEREST_CATEGORIES = [
  'AI and Machine Learning',
  'Programming',
  'Web Development',
  'Robotics',
  'Electronics',
  'Design',
  'Photography',
  'Film and Media',
  'Entrepreneurship',
  'Finance',
  'Research',
  'Sustainability',
  'Social Impact',
  'Public Speaking',
  'Sports',
  'Music',
  'Writing',
] as const;

export const SKILLS_LIST = [
  'Python',
  'C++',
  'JavaScript',
  'TypeScript',
  'React',
  'HTML/CSS',
  'Node.js',
  'Machine Learning',
  'Embedded Systems',
  'Arduino / ROS',
  'Figma',
  'UI/UX Design',
  'Photography',
  'Video Editing',
  'Data Analysis',
  'Public Speaking',
  'Leadership',
  'Writing',
  'Teamwork',
  'Financial Modeling',
] as const;

export const OPPORTUNITY_TYPES = [
  'Workshop',
  'Competition',
  'Hackathon',
  'Technical',
  'Cultural',
  'Club',
  'Volunteering',
  'Research',
  'Project',
  'Community',
] as const;

export const OPPORTUNITY_MODES = ['On-Campus', 'Nearby', 'Online'] as const;

export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;

export const ACADEMIC_YEARS = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
  'Postgraduate',
] as const;

export const DEPARTMENTS = [
  'Computer Science and Engineering',
  'Artificial Intelligence and Data Science',
  'Electronics and Communication Engineering',
  'Electrical and Electronics Engineering',
  'Mechanical Engineering',
  'Information Technology',
  'Computer and Communication Engineering',
  'Civil Engineering',
  'Biomedical Engineering',
  'Business and Management',
] as const;

export const CAREER_GOALS = [
  { id: 'Technology and Innovation', description: 'Build software, AI, robotics, and engineering products' },
  { id: 'Research and Academia', description: 'Explore research publications, labs, and higher studies' },
  { id: 'Creative Industries', description: 'Design, photography, film, media, and storytelling' },
  { id: 'Entrepreneurship', description: 'Launch startups, validate problems, and pitch ideas' },
  { id: 'Social Impact', description: 'Lead sustainability, volunteering, and community programs' },
  { id: 'Finance and Consulting', description: 'Business strategy, analytics, and financial literacy' },
] as const;

export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export const PROJECT_CATEGORIES = [
  'AI & Data',
  'Web & Mobile',
  'Robotics & IoT',
  'Creative & Media',
  'Social Impact',
  'Sustainability',
  'FinTech',
  'Research',
  'Other',
] as const;

export const ACHIEVEMENT_CATEGORIES = [
  'Workshop',
  'Competition',
  'Hackathon',
  'Project',
  'Club',
  'Volunteering',
  'Certificate',
  'Achievement',
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Workshop: '#8B5CF6',
  Competition: '#F59E0B',
  Hackathon: '#EC4899',
  Technical: '#38BDF8',
  Cultural: '#F472B6',
  Club: '#6366F1',
  Volunteering: '#34D399',
  Research: '#A78BFA',
  Project: '#14B8A6',
  Community: '#22C55E',
};
