import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IProjectRole {
  name: string;
  requiredCount: number;
  filledCount: number;
  skills: string[];
}

export interface IProjectMember {
  userId: Types.ObjectId;
  role: string;
  joinedAt: Date;
}

export interface IProject extends Document {
  title: string;
  problemStatement: string;
  description: string;
  category: string;
  requiredSkills: string[];
  deadline: Date;
  roles: IProjectRole[];
  requiredMembers: number;
  members: IProjectMember[];
  recruitmentStatus: 'Recruiting' | 'In progress' | 'Completed';
  ownerId: Types.ObjectId;
  isSample: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true, index: true },
    problemStatement: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    requiredSkills: { type: [String], default: [], index: true },
    deadline: { type: Date, required: true },
    roles: [
      {
        name: { type: String, required: true, trim: true },
        requiredCount: { type: Number, required: true, min: 1 },
        filledCount: { type: Number, default: 0, min: 0 },
        skills: { type: [String], default: [] },
      },
    ],
    requiredMembers: { type: Number, required: true, min: 1 },
    members: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        role: { type: String, required: true },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    recruitmentStatus: {
      type: String,
      enum: ['Recruiting', 'In progress', 'Completed'],
      default: 'Recruiting',
      index: true,
    },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Project = mongoose.model<IProject>('Project', projectSchema);
