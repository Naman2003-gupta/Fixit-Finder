import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  slug: { 
    type: String, 
    required: true, 
    unique: true 
  },
  category: { 
    type: String, 
    required: true,
    enum: ['Laptop', 'Smartphone', 'Tablet', 'Headphones', 'Smartwatch', 'Other']
  },
  description: String,
  imageUrl: String,
  commonIssues: [{
    title: String,
    description: String,
    solutionSteps: [String]
  }],
  safetyTips: [String],
  searchCount: { 
    type: Number, 
    default: 0 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Update the updatedAt field on save
ProductSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Only create model if it doesn't exist (for Next.js hot reload)
export default mongoose.models.Product || mongoose.model('Product', ProductSchema);