import { Schema, model, Document } from 'mongoose';

export interface IQuizQuestion {
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface IDailyDiscovery extends Document {
  slug: string;
  title: string;
  category: string;
  targetDate: string; // YYYY-MM-DD
  shortIntro: string;
  problemItSolves: string;
  howItWorks: string;
  architectureWorkflow: string;
  realWorldApplications: string[];
  practicalExample: string;
  toolsToExplore: { name: string; url: string; description: string }[];
  quizQuestions: IQuizQuestion[];
  interviewQuestions: { question: string; answer: string }[];
  createdAt: Date;
  updatedAt: Date;
}

const quizQuestionSchema = new Schema<IQuizQuestion>(
  {
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctOptionIndex: { type: Number, required: true },
    explanation: { type: String, required: true }
  },
  { _id: false }
);

const dailyDiscoverySchema = new Schema<IDailyDiscovery>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, index: true },
    category: { type: String, required: true, index: true },
    targetDate: { type: String, required: true, unique: true, index: true },
    shortIntro: { type: String, required: true },
    problemItSolves: { type: String, required: true },
    howItWorks: { type: String, required: true },
    architectureWorkflow: { type: String, required: true },
    realWorldApplications: { type: [String], default: [] },
    practicalExample: { type: String, required: true },
    toolsToExplore: [
      {
        name: { type: String, required: true },
        url: { type: String, required: true },
        description: { type: String, required: true }
      }
    ],
    quizQuestions: [quizQuestionSchema],
    interviewQuestions: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true }
      }
    ]
  },
  { timestamps: true }
);

dailyDiscoverySchema.index({ title: 'text', shortIntro: 'text', problemItSolves: 'text' });

export const DailyDiscovery = model<IDailyDiscovery>('DailyDiscovery', dailyDiscoverySchema);
