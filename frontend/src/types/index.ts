export type UserRole = 'student' | 'organizer' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  isDemo?: boolean;
}

export interface StudentProfile {
  _id?: string;
  userId: string;
  fullName: string;
  collegeEmail: string;
  college: string;
  department: string;
  academicYear: 'First Year' | 'Second Year' | 'Third Year' | 'Fourth Year' | 'Postgraduate';
  section?: string;
  bio?: string;
  skills: string[];
  interests: string[];
  careerGoal: string;
  preferredCategories: string[];
  availableDays: string[];
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  city: string;
  avatarHue: number;
  savedOpportunities?: string[];
  notificationPrefs?: {
    opportunityAlerts: boolean;
    deadlineReminders: boolean;
    connectionRequests: boolean;
    projectUpdates: boolean;
  };
  onboarded: boolean;
}

export interface OrganizerProfile {
  _id?: string;
  userId: string;
  organizationName: string;
  contactName: string;
  departmentOrClub: string;
  description: string;
  verified: boolean;
  verifiedAt?: string;
  avatarHue: number;
}

export interface FactorBreakdown {
  key: 'interest' | 'skill' | 'goal' | 'category' | 'availability' | 'experience';
  label: string;
  weightPercent: number;
  normalizedScore: number;
  weightedPoints: number;
  maxPoints: number;
  note: string;
}

export interface RecommendationResult {
  overallScore: number;
  factors: FactorBreakdown[];
  explanation: string;
  matchedInterests: string[];
  matchedSkills: string[];
}

export interface OpportunityItem {
  id: string;
  _id?: string;
  title: string;
  description: string;
  category: string;
  organizerId: string;
  organizerName: string;
  organizerVerified: boolean;
  date: string;
  time: string;
  durationHours: number;
  registrationDeadline: string;
  mode: 'On-Campus' | 'Nearby' | 'Online';
  venue: string;
  address: string;
  city: string;
  coordinates?: { lat?: number; lng?: number };
  requiredSkills: string[];
  tags: string[];
  relevantGoals: string[];
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  totalSeats: number;
  registeredCount: number;
  availableSeats: number;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  status: 'open' | 'closed' | 'cancelled' | 'completed';
  isSample?: boolean;
  isSaved?: boolean;
  registrationStatus?: string | null;
  recommendation?: RecommendationResult | null;
  distanceKm?: number | null;
  openStreetMapUrl?: string | null;
}

export interface NotificationItem {
  _id: string;
  type: 'opportunity' | 'registration' | 'reminder' | 'deadline' | 'connection' | 'project' | 'moderation';
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface PublicStudent {
  userId: string;
  fullName: string;
  college: string;
  department: string;
  academicYear: string;
  bio?: string;
  skills: string[];
  interests: string[];
  careerGoal: string;
  experienceLevel: string;
  city?: string;
  avatarHue: number;
  isDemo?: boolean;
  sharedInterests: string[];
  connectionId?: string | null;
  connectionStatus?: 'none' | 'pending_sent' | 'pending_received' | 'connected' | 'rejected';
  verifiedParticipations?: number;
}

export interface ProjectRoleItem {
  name: string;
  requiredCount: number;
  filledCount: number;
  openSlots: number;
  skills: string[];
  myApplicationStatus?: string | null;
}

export interface ProjectItem {
  id: string;
  title: string;
  problemStatement: string;
  description: string;
  category: string;
  requiredSkills: string[];
  deadline: string;
  roles: ProjectRoleItem[];
  requiredMembers: number;
  members: {
    userId: string;
    role: string;
    fullName: string;
    department: string;
    avatarHue: number;
  }[];
  recruitmentStatus: 'Recruiting' | 'In progress' | 'Completed';
  ownerId: string;
  ownerName: string;
  ownerDepartment: string;
  isOwner: boolean;
  isMember: boolean;
  isSample?: boolean;
}

export interface AchievementItem {
  _id: string;
  title: string;
  category: string;
  date: string;
  description: string;
  skills: string[];
  hours: number;
  verificationStatus: 'self-reported' | 'organizer-verified';
  verifiedByOrganizerName?: string;
  isSample?: boolean;
}

export interface TalentAssessmentData {
  categoryScores: { category: string; score: number; maxScore: number; percentage: number }[];
  topCategories: string[];
  suggestedInterests: {
    interest: string;
    percentage: number;
    alreadyInProfile: boolean;
    reasons: { questionNumber: number; choiceText: string }[];
  }[];
  suggestedSkills: string[];
  suggestedClubs: string[];
  suggestedActivities: { activity: string; fromInterest: string }[];
  updatedAt?: string;
}
