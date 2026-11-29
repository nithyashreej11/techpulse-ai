import { Schema, model, Document } from 'mongoose';

export interface IJobOpportunity extends Document {
  company: string;
  title: string;
  roleCategory: 'AI/ML' | 'GenAI' | 'Backend' | 'Full-Stack' | 'Cloud & DevOps' | 'Software Engineering';
  location: string; // Bengaluru, Hyderabad, Gurugram, Pune, Remote, India
  workplaceType: 'On-site' | 'Hybrid' | 'Remote';
  experienceLevel: 'Internship' | 'Entry-Level / Graduate' | '1-3 Years' | '3-5 Years';
  requiredSkills: string[];
  eligibility: string;
  applicationDeadline?: string;
  officialApplicationLink: string;
  sourceVerified: boolean;
  isActive: boolean;
  postedDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const jobOpportunitySchema = new Schema<IJobOpportunity>(
  {
    company: { type: String, required: true, trim: true, index: true },
    title: { type: String, required: true, trim: true, index: true },
    roleCategory: {
      type: String,
      required: true,
      enum: ['AI/ML', 'GenAI', 'Backend', 'Full-Stack', 'Cloud & DevOps', 'Software Engineering'],
      index: true
    },
    location: { type: String, required: true, trim: true, index: true },
    workplaceType: { type: String, enum: ['On-site', 'Hybrid', 'Remote'], default: 'Hybrid' },
    experienceLevel: {
      type: String,
      required: true,
      enum: ['Internship', 'Entry-Level / Graduate', '1-3 Years', '3-5 Years'],
      index: true
    },
    requiredSkills: { type: [String], default: [] },
    eligibility: { type: String, required: true },
    applicationDeadline: { type: String },
    officialApplicationLink: { type: String, required: true, trim: true },
    sourceVerified: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
    postedDate: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

jobOpportunitySchema.index({ company: 'text', title: 'text', requiredSkills: 'text', location: 'text' });

export const JobOpportunity = model<IJobOpportunity>('JobOpportunity', jobOpportunitySchema);
