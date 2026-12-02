import mongoose, { Schema, Document, Types } from 'mongoose';

export type RegistrationStatus = 'registered' | 'confirmed' | 'attended' | 'cancelled' | 'removed';

export interface IRegistration extends Document {
  opportunityId: Types.ObjectId;
  studentId: Types.ObjectId;
  status: RegistrationStatus;
  attendedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const registrationSchema = new Schema<IRegistration>(
  {
    opportunityId: { type: Schema.Types.ObjectId, ref: 'Opportunity', required: true, index: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: {
      type: String,
      enum: ['registered', 'confirmed', 'attended', 'cancelled', 'removed'],
      default: 'registered',
      index: true,
    },
    attendedAt: { type: Date },
  },
  { timestamps: true }
);

registrationSchema.index({ opportunityId: 1, studentId: 1 }, { unique: true });

export const Registration = mongoose.model<IRegistration>('Registration', registrationSchema);
