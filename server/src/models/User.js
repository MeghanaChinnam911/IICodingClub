import mongoose from 'mongoose';

const progressItemSchema = new mongoose.Schema(
  {
    lcNumber: { type: Number, required: true },
    status: { type: String, enum: ['solved', 'review'], required: true },
    submissionId: { type: String, default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    regNo: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'coordinator'], default: 'student' },
    section: { type: Number, required: true, min: 1, max: 18 },
    batch: { type: Number, required: true, enum: [1, 2, 3] },
    progress: { type: [progressItemSchema], default: [] },
  },
  { timestamps: true }
);

userSchema.index({ section: 1 });
userSchema.index({ batch: 1 });

export default mongoose.model('User', userSchema);
