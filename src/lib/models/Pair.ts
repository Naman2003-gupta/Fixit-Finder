// models/Part.ts
import mongoose from 'mongoose';

const PartSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  compatibility: [String],
  price: { type: Number, required: true },
  availability: { type: Boolean, default: true },
  stock: { type: Number, default: 0 },
  image: String,
  description: String,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Part || mongoose.model('Part', PartSchema);