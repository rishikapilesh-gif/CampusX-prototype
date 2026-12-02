import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStudentProfile extends Document {
  userId: Types.ObjectId;
  fullName: string;
  collegeEmail: string;
  college: string;
  department: string;
  academicYear: string;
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
  savedOpportunities: Types.ObjectId[];
  notificationPrefs: {
    opportunityAlerts: boolean;
    deadlineReminders: boolean;
    connectionRequests: boolean;
    projectUpdates: boolean;
  };
  onboarded: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const studentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    collegeEmail: { type: String, required: true, lowercase: true, trim: true },
    college: { type: String, default: 'Sri Eshwar College of Engineering', trim: true },
    department: { type: String, default: 'Computer Science and Engineering', index: true },
    academicYear: { type: String, default: 'First Year' },
    section: { type: String, default: '', trim: true },
    bio: { type: String, default: '', trim: true, maxlength: 500 },
    skills: { type: [String], default: [], index: true },
    interests: { type: [String], default: [], index: true },
    careerGoal: { type: String, default: '' },
    preferredCategories: { type: [String], default: [] },
    availableDays: { type: [String], default: [] },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    city: { type: String, default: 'Coimbatore', trim: true },
    avatarHue: { type: Number, default: 262 },
    savedOpportunities: [{ type: Schema.Types.ObjectId, ref: 'Opportunity' }],
    notificationPrefs: {
      opportunityAlerts: { type: Boolean, default: true },
      deadlineReminders: { type: Boolean, default: true },
      connectionRequests: { type: Boolean, default: true },
      projectUpdates: { type: Boolean, default: true },
    },
    onboarded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const StudentProfile = mongoose.model<IStudentProfile>('StudentProfile', studentProfileSchema);
