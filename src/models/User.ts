import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  image: { type: String },
  emailVerified: { type: Date },
  role: { type: String, enum: ['user', 'technician', 'admin'], default: 'user' },
  location: {
    lat: Number,
    lng: Number,
    address: String,
  },
  language: { type: String, default: 'en' },
  pushSubscription: { type: mongoose.Schema.Types.Mixed },
  badges: [{ type: String }],
  xp: { type: Number, default: 0 },
  sustainabilityScore: { type: Number, default: 0 },
  devices: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Device' }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const User =
  (mongoose.models.User as mongoose.Model<any>) || mongoose.model('User', UserSchema);

export default User;
