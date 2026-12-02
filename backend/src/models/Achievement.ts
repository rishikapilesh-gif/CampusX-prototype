import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IAchievement extends Document {
  studentId: Types.ObjectId;
  title: string;
  category: string;
  date: Date;
  description: string;
  skills: string[];
  hours: number;
  verificationStatus: 'self-reported' | 'organizer-verified';
  verifiedByOrganizerName?: string;
  opportunityId?: Types.ObjectId;
  isSample: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const achievementSchema = new Schema<IAchievement>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Workshop', 'Competition', 'Hackathon', 'Project', 'Club', 'Volunteering', 'Certificate', 'Achievement'],
      required: true,
    },
    date: { type: Date, required: true },
    description: { type: String, default: '', trim: true },
    skills: { type: [String], default: [] },
    hours: { type: Number, default: 0, min: 0 },
    verificationStatus: {
      type: String,
      enum: ['self-reported', 'organizer-verified'],
      default: 'self-reported',
    },
    verifiedByOrganizerName: { type: String, trim: true },
    opportunityId: { type: Schema.Types.ObjectId, ref: 'Opportunity' },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

achievementSchema.index(
  { studentId: 1, opportunityId: 1 },
  { unique: true, partialFilterExpression: { opportunityId: { $exists: true } } }
);

export const Achievement = mongoose.model<IAchievement>('Achievement', achievementSchema);
