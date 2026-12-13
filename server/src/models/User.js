import mongoose from 'mongoose';

const progressItemSchema = new mongoose.Schema(
  {
    lcNumber: { type: Number, required: true },
    status: { type: String, enum: ['solved', 'review'], required: true },
    submissionId: { type: String, default: null },
    source: { type: String, enum: ['public_sync', 'extension', 'portal_open', null], default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const leetcodeSyncSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['unlinked', 'ok', 'unavailable'],
      default: 'unlinked',
    },
    lastSyncedAt: { type: Date, default: null },
    lastError: { type: String, default: null },
    lastCheckedCount: { type: Number, default: 0 },
    partialHistory: { type: Boolean, default: false },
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
    leetcodeUsername: { type: String, trim: true, default: null },
    leetcodeSync: { type: leetcodeSyncSchema, default: () => ({ status: 'unlinked' }) },
    progress: { type: [progressItemSchema], default: [] },
  },
  { timestamps: true }
);

userSchema.index({ section: 1 });
userSchema.index({ batch: 1 });
userSchema.index({ leetcodeUsername: 1 }, { sparse: true });

export default mongoose.model('User', userSchema);
