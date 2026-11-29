import { Schema, model, Document, Types } from 'mongoose';

export interface IChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations?: { title: string; url: string; snippet?: string }[];
  timestamp: Date;
}

export interface IChatThread extends Document {
  userId: Types.ObjectId;
  title: string;
  messages: IChatMessage[];
  modelUsed: string;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const chatMessageSchema = new Schema<IChatMessage>(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    citations: [
      {
        title: { type: String, required: true },
        url: { type: String, required: true },
        snippet: { type: String }
      }
    ],
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const chatThreadSchema = new Schema<IChatThread>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'New Conversation', trim: true },
    messages: [chatMessageSchema],
    modelUsed: { type: String, default: 'openai/gpt-oss-120b' },
    isPinned: { type: Boolean, default: false }
  },
  { timestamps: true }
);

chatThreadSchema.index({ title: 'text', 'messages.content': 'text' });

export const ChatThread = model<IChatThread>('ChatThread', chatThreadSchema);
