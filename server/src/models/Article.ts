import { Schema, model, Document } from 'mongoose';

export type ArticleCategory =
  | 'Artificial Intelligence'
  | 'Generative AI'
  | 'LLMs'
  | 'AI Agents'
  | 'MCP Servers'
  | 'Software Engineering'
  | 'Programming Languages'
  | 'Web Development'
  | 'Cloud Computing'
  | 'DevOps'
  | 'Cybersecurity'
  | 'System Design'
  | 'Databases'
  | 'Open-Source'
  | 'Developer Tools'
  | 'Technology Companies'
  | 'Research Papers';

export interface IArticle extends Document {
  headline: string;
  originalPublicationDate: Date;
  source: string;
  summary: string;
  technicalExplanation: string;
  whyItMatters: string;
  careerRelevance: string;
  originalArticleLink: string;
  category: ArticleCategory;
  tags: string[];
  contentHash: string;
  relevanceScore: number;
  isEditorChoice?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const articleSchema = new Schema<IArticle>(
  {
    headline: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    originalPublicationDate: {
      type: Date,
      required: true,
      default: Date.now,
      index: true
    },
    source: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    summary: {
      type: String,
      required: true
    },
    technicalExplanation: {
      type: String,
      required: true
    },
    whyItMatters: {
      type: String,
      required: true
    },
    careerRelevance: {
      type: String,
      required: true
    },
    originalArticleLink: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      index: true
    },
    tags: {
      type: [String],
      default: []
    },
    contentHash: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    relevanceScore: {
      type: Number,
      default: 80,
      min: 0,
      max: 100,
      index: true
    },
    isEditorChoice: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Compound text index for global search
articleSchema.index({
  headline: 'text',
  summary: 'text',
  technicalExplanation: 'text',
  tags: 'text'
});

export const Article = model<IArticle>('Article', articleSchema);
