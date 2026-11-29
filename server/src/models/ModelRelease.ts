import { Schema, model, Document } from 'mongoose';

export interface IBenchmark {
  benchmarkName: string;
  score: number;
  metric: string;
  verified: boolean;
}

export interface IModelRelease extends Document {
  name: string;
  developer: string;
  releaseDate: Date;
  version: string;
  modalities: string[];
  contextWindow: string;
  parametersCount?: string;
  license: string;
  apiAvailable: boolean;
  pricing: {
    inputPer1M: number;
    outputPer1M: number;
    currency: string;
  };
  benchmarks: IBenchmark[];
  capabilities: string[];
  architecture: string;
  officialAnnouncementUrl: string;
  paperUrl?: string;
  huggingFaceUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const benchmarkSchema = new Schema<IBenchmark>(
  {
    benchmarkName: { type: String, required: true },
    score: { type: Number, required: true },
    metric: { type: String, required: true },
    verified: { type: Boolean, default: true }
  },
  { _id: false }
);

const modelReleaseSchema = new Schema<IModelRelease>(
  {
    name: { type: String, required: true, trim: true, unique: true, index: true },
    developer: { type: String, required: true, trim: true, index: true },
    releaseDate: { type: Date, required: true, default: Date.now, index: true },
    version: { type: String, default: '1.0' },
    modalities: { type: [String], default: ['text->text'] },
    contextWindow: { type: String, required: true },
    parametersCount: { type: String },
    license: { type: String, default: 'Proprietary' },
    apiAvailable: { type: Boolean, default: true },
    pricing: {
      inputPer1M: { type: Number, default: 0 },
      outputPer1M: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' }
    },
    benchmarks: [benchmarkSchema],
    capabilities: { type: [String], default: [] },
    architecture: { type: String, required: true },
    officialAnnouncementUrl: { type: String, required: true },
    paperUrl: { type: String },
    huggingFaceUrl: { type: String }
  },
  { timestamps: true }
);

modelReleaseSchema.index({ name: 'text', developer: 'text', capabilities: 'text', architecture: 'text' });

export const ModelRelease = model<IModelRelease>('ModelRelease', modelReleaseSchema);
