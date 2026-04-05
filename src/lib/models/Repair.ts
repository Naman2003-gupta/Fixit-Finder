// models/Repair.ts
import mongoose from 'mongoose';

const RepairSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceType: { type: String, required: true },
  deviceModel: { type: String },
  issue: { type: String, required: true },
  diagnosis: { type: String },
  status: { type: String, enum: ['pending', 'in-progress', 'fixed', 'failed'], default: 'pending' },
  cost: { type: Number },
  costSaved: { type: Number },
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop' },
  technicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  beforePhotos: [String],
  afterPhotos: [String],
  completedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Repair || mongoose.model('Repair', RepairSchema);