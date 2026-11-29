import { Schema, model, Document, Types } from 'mongoose';

export interface IUserProgress extends Document {
  userId: Types.ObjectId;
  completedTopics: string[]; // slugs
  completedDiscoveries: string[]; // slugs
  bookmarkedArticles: Types.ObjectId[];
  savedModels: Types.ObjectId[];
  savedTopics: string[];
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  quizScores: {
    discoverySlug: string;
    score: number;
    total: number;
    date: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const userProgressSchema = new Schema<IUserProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    completedTopics: { type: [String], default: [] },
    completedDiscoveries: { type: [String], default: [] },
    bookmarkedArticles: [{ type: Schema.Types.ObjectId, ref: 'Article' }],
    savedModels: [{ type: Schema.Types.ObjectId, ref: 'ModelRelease' }],
    savedTopics: { type: [String], default: [] },
    streakDays: { type: Number, default: 1 },
    lastActiveDate: { type: String, default: () => new Date().toISOString().split('T')[0] },
    quizScores: [
      {
        discoverySlug: { type: String, required: true },
        score: { type: Number, required: true },
        total: { type: Number, required: true },
        date: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

export const UserProgress = model<IUserProgress>('UserProgress', userProgressSchema);
