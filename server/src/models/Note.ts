import { Schema, model, Document, Types } from 'mongoose';

export interface INote extends Document {
  userId: Types.ObjectId;
  title: string;
  content: string; // Markdown
  collectionName: string;
  tags: string[];
  linkedArticleId?: Types.ObjectId;
  linkedTopicSlug?: string;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<INote>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    collectionName: { type: String, default: 'General Notes', trim: true, index: true },
    tags: { type: [String], default: [] },
    linkedArticleId: { type: Schema.Types.ObjectId, ref: 'Article' },
    linkedTopicSlug: { type: String },
    isPinned: { type: Boolean, default: false }
  },
  { timestamps: true }
);

noteSchema.index({ title: 'text', content: 'text', tags: 'text' });

export const Note = model<INote>('Note', noteSchema);
