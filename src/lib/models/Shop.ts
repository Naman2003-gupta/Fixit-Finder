// models/Shop.ts
import mongoose from 'mongoose';

const ShopSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  location: {
    lat: Number,
    lng: Number,
  },
  phone: { type: String },
  email: { type: String },
  website: { type: String },
  hours: {
    monday: String,
    tuesday: String,
    wednesday: String,
    thursday: String,
    friday: String,
    saturday: String,
    sunday: String,
  },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  services: [String],
  images: [String],
  placeId: { type: String, unique: true },
  verified: { type: Boolean, default: false },
  technicianIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Shop || mongoose.model('Shop', ShopSchema);