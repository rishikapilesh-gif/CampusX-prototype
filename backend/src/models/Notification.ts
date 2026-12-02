import mongoose, { Schema, Document, Types } from 'mongoose';

export type NotificationType =
  | 'opportunity'
  | 'registration'
  | 'reminder'
  | 'deadline'
  | 'connection'
  | 'project'
  | 'moderation';

export interface INotification extends Document {
  userId: Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  dedupeKey?: string;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['opportunity', 'registration', 'reminder', 'deadline', 'connection', 'project', 'moderation'],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    link: { type: String, default: '' },
    dedupeKey: { type: String },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

notificationSchema.index(
  { userId: 1, dedupeKey: 1 },
  { unique: true, partialFilterExpression: { dedupeKey: { $type: 'string' } } }
);

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
