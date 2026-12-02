import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IOrganizerProfile extends Document {
  userId: Types.ObjectId;
  organizationName: string;
  contactName: string;
  departmentOrClub: string;
  description: string;
  verified: boolean;
  verifiedAt?: Date;
  verifiedBy?: Types.ObjectId;
  avatarHue: number;
  createdAt: Date;
  updatedAt: Date;
}

const organizerProfileSchema = new Schema<IOrganizerProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    organizationName: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    departmentOrClub: { type: String, default: 'Campus Club', trim: true },
    description: { type: String, default: '', trim: true },
    verified: { type: Boolean, default: false, index: true },
    verifiedAt: { type: Date },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    avatarHue: { type: Number, default: 210 },
  },
  { timestamps: true }
);

export const OrganizerProfile = mongoose.model<IOrganizerProfile>('OrganizerProfile', organizerProfileSchema);
