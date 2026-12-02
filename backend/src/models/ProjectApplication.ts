import mongoose, { Schema, Document, Types } from 'mongoose';

export type ApplicationStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Waitlisted';

export interface IProjectApplication extends Document {
  projectId: Types.ObjectId;
  applicantId: Types.ObjectId;
  roleName: string;
  message: string;
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const projectApplicationSchema = new Schema<IProjectApplication>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    applicantId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    roleName: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Waitlisted'],
      default: 'Pending',
      index: true,
    },
  },
  { timestamps: true }
);

projectApplicationSchema.index({ projectId: 1, applicantId: 1, roleName: 1 }, { unique: true });

export const ProjectApplication = mongoose.model<IProjectApplication>(
  'ProjectApplication',
  projectApplicationSchema
);
