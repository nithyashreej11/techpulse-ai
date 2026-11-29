import { Schema, model, Document } from 'mongoose';

export interface IInterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface IResourceLink {
  title: string;
  url: string;
  type: 'Documentation' | 'Paper' | 'Book' | 'Video' | 'Tutorial';
}

export interface IExplanationLevel {
  summary: string;
  depthExplanation: string;
  codeSnippet?: string;
  keyTakeaway: string;
}

export interface ILearningTopic extends Document {
  slug: string;
  title: string;
  category: 'AI/GenAI' | 'Software Engineering' | 'Web Development' | 'Cloud & DevOps' | 'Databases' | 'System Design' | 'Cybersecurity';
  subcategory: string;
  icon?: string;
  // 11 Core Pillars
  definition: string;
  whyItExists: string;
  problemItSolves: string;
  howItWorksInternally: string;
  architectureDiagramMermaid?: string;
  practicalExamples: string; // Markdown formatted with code
  industryUseCases: string[];
  advantages: string[];
  limitations: string[];
  relatedConcepts: string[];
  interviewQuestions: IInterviewQuestion[];
  learningResources: IResourceLink[];
  // 3 Explanation Levels
  levels: {
    beginner: IExplanationLevel;
    intermediate: IExplanationLevel;
    advanced: IExplanationLevel;
  };
  orderIndex: number;
  createdAt: Date;
  updatedAt: Date;
}

const interviewQuestionSchema = new Schema<IInterviewQuestion>(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' }
  },
  { _id: false }
);

const resourceLinkSchema = new Schema<IResourceLink>(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
    type: { type: String, enum: ['Documentation', 'Paper', 'Book', 'Video', 'Tutorial'], default: 'Documentation' }
  },
  { _id: false }
);

const explanationLevelSchema = new Schema<IExplanationLevel>(
  {
    summary: { type: String, required: true },
    depthExplanation: { type: String, required: true },
    codeSnippet: { type: String },
    keyTakeaway: { type: String, required: true }
  },
  { _id: false }
);

const learningTopicSchema = new Schema<ILearningTopic>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, index: true },
    category: {
      type: String,
      required: true,
      enum: ['AI/GenAI', 'Software Engineering', 'Web Development', 'Cloud & DevOps', 'Databases', 'System Design', 'Cybersecurity'],
      index: true
    },
    subcategory: { type: String, required: true, index: true },
    icon: { type: String },
    definition: { type: String, required: true },
    whyItExists: { type: String, required: true },
    problemItSolves: { type: String, required: true },
    howItWorksInternally: { type: String, required: true },
    architectureDiagramMermaid: { type: String },
    practicalExamples: { type: String, required: true },
    industryUseCases: { type: [String], default: [] },
    advantages: { type: [String], default: [] },
    limitations: { type: [String], default: [] },
    relatedConcepts: { type: [String], default: [] },
    interviewQuestions: [interviewQuestionSchema],
    learningResources: [resourceLinkSchema],
    levels: {
      beginner: { type: explanationLevelSchema, required: true },
      intermediate: { type: explanationLevelSchema, required: true },
      advanced: { type: explanationLevelSchema, required: true }
    },
    orderIndex: { type: Number, default: 0 }
  },
  { timestamps: true }
);

learningTopicSchema.index({ title: 'text', definition: 'text', howItWorksInternally: 'text', practicalExamples: 'text' });

export const LearningTopic = model<ILearningTopic>('LearningTopic', learningTopicSchema);
