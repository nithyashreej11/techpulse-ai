import { Schema, model, Document } from 'mongoose';

export interface ICompany extends Document {
  name: string;
  slug: string;
  headquarters: string;
  foundedYear: number;
  overview: string;
  products: string[];
  engineeringAreas: string[];
  aiInitiatives: string[];
  recentAnnouncements: {
    headline: string;
    date: string;
    url: string;
  }[];
  acquisitions: string[];
  researchHighlights: string[];
  careersPageUrl: string;
  engineeringBlogUrl: string;
  logoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const companySchema = new Schema<ICompany>(
  {
    name: { type: String, required: true, unique: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    headquarters: { type: String, required: true },
    foundedYear: { type: Number, required: true },
    overview: { type: String, required: true },
    products: { type: [String], default: [] },
    engineeringAreas: { type: [String], default: [] },
    aiInitiatives: { type: [String], default: [] },
    recentAnnouncements: [
      {
        headline: { type: String, required: true },
        date: { type: String, required: true },
        url: { type: String, required: true }
      }
    ],
    acquisitions: { type: [String], default: [] },
    researchHighlights: { type: [String], default: [] },
    careersPageUrl: { type: String, required: true },
    engineeringBlogUrl: { type: String, required: true },
    logoUrl: { type: String }
  },
  { timestamps: true }
);

companySchema.index({ name: 'text', overview: 'text', engineeringAreas: 'text', aiInitiatives: 'text' });

export const Company = model<ICompany>('Company', companySchema);
