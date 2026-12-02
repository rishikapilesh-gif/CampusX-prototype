import mongoose, { Schema, Document, Types } from 'mongoose';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface IOpportunity extends Document {
  title: string;
  description: string;
  category: string;
  organizerId: Types.ObjectId;
  organizerName: string;
  organizerVerified: boolean;
  date: Date;
  time: string;
  durationHours: number;
  registrationDeadline: Date;
  mode: 'On-Campus' | 'Nearby' | 'Online';
  venue: string;
  address: string;
  city: string;
  coordinates?: {
    lat?: number;
    lng?: number;
  };
  requiredSkills: string[];
  tags: string[];
  relevantGoals: string[];
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  totalSeats: number;
  registeredCount: number;
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  status: 'open' | 'closed' | 'cancelled' | 'completed';
  isSample: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const opportunitySchema = new Schema<IOpportunity>(
  {
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    organizerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    organizerName: { type: String, required: true, trim: true },
    organizerVerified: { type: Boolean, default: false },
    date: { type: Date, required: true, index: true },
    time: { type: String, required: true, default: '10:00 AM' },
    durationHours: { type: Number, default: 2, min: 1 },
    registrationDeadline: { type: Date, required: true, index: true },
    mode: {
      type: String,
      enum: ['On-Campus', 'Nearby', 'Online'],
      required: true,
      index: true,
    },
    venue: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, default: 'Coimbatore', trim: true, index: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    requiredSkills: { type: [String], default: [], index: true },
    tags: { type: [String], default: [], index: true },
    relevantGoals: { type: [String], default: [] },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    totalSeats: { type: Number, required: true, min: 1 },
    registeredCount: { type: Number, default: 0, min: 0 },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    rejectionReason: { type: String, trim: true },
    status: {
      type: String,
      enum: ['open', 'closed', 'cancelled', 'completed'],
      default: 'open',
      index: true,
    },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

opportunitySchema.index({ title: 'text', description: 'text', organizerName: 'text', tags: 'text' });

export const Opportunity = mongoose.model<IOpportunity>('Opportunity', opportunitySchema);
