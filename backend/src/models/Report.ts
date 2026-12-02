import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IReport extends Document {
  reporterId: Types.ObjectId;
  targetType: 'opportunity' | 'project' | 'user';
  targetId: Types.ObjectId;
  targetTitle: string;
  reason: string;
  details: string;
  status: 'pending' | 'resolved' | 'dismissed';
  reviewedBy?: Types.ObjectId;
  resolutionNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetType: {
      type: String,
      enum: ['opportunity', 'project', 'user'],
      required: true,
    },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true },
    targetTitle: { type: String, required: true, trim: true },
    reason: { type: String, required: true, trim: true },
    details: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['pending', 'resolved', 'dismissed'],
      default: 'pending',
      index: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    resolutionNote: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const Report = mongoose.model<IReport>('Report', reportSchema);
