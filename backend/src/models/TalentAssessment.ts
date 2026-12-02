import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ITalentAssessment extends Document {
  studentId: Types.ObjectId;
  answers: number[];
  categoryScores: {
    category: string;
    score: number;
    maxScore: number;
    percentage: number;
  }[];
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
  createdAt: Date;
  updatedAt: Date;
}

const talentAssessmentSchema = new Schema<ITalentAssessment>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    answers: { type: [Number], required: true },
    categoryScores: [
      {
        category: { type: String, required: true },
        score: { type: Number, required: true },
        maxScore: { type: Number, required: true },
        percentage: { type: Number, required: true },
      },
    ],
    topCategories: { type: [String], default: [] },
    suggestedInterests: [
      {
        interest: { type: String, required: true },
        percentage: { type: Number, required: true },
        alreadyInProfile: { type: Boolean, default: false },
        reasons: [
          {
            questionNumber: { type: Number, required: true },
            choiceText: { type: String, required: true },
          },
        ],
      },
    ],
    suggestedSkills: { type: [String], default: [] },
    suggestedClubs: { type: [String], default: [] },
    suggestedActivities: [
      {
        activity: { type: String, required: true },
        fromInterest: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

export const TalentAssessment = mongoose.model<ITalentAssessment>('TalentAssessment', talentAssessmentSchema);
