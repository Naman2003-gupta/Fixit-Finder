// models/ForumPost.ts
import mongoose from 'mongoose';

const AnswerSchema = new mongoose.Schema({
  body: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
});

const ForumPostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  body: { type: String, required: true },
  deviceCategory: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  answers: [AnswerSchema],
  tags: [String],
  views: { type: Number, default: 0 },
  solved: { type: Boolean, default: false },
  solvedAnswerId: { type: mongoose.Schema.Types.ObjectId },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.models.ForumPost || mongoose.model('ForumPost', ForumPostSchema);