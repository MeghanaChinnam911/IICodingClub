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

const leetcodeHistoryEntrySchema = new mongoose.Schema(
  {
    previousUsername: { type: String, default: null },
    newUsername: { type: String, default: null },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    changedByRole: { type: String, enum: ['student', 'coordinator', null], default: null },
    changedAt: { type: Date, default: Date.now },
    previousSolvedCount: { type: Number, default: 0 },
    archivedProgress: { type: [progressItemSchema], default: [] },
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
    profilePicture: { type: String, default: null, maxlength: 400000 },
    leetcodeUsername: { type: String, trim: true, default: null },
    leetcodeUsernameLower: { type: String, trim: true, lowercase: true },
    leetcodeSync: { type: leetcodeSyncSchema, default: () => ({ status: 'unlinked' }) },
    leetcodeUsernameHistory: { type: [leetcodeHistoryEntrySchema], default: [] },
    progress: { type: [progressItemSchema], default: [] },
  },
  { timestamps: true }
);

userSchema.pre('save', function syncNormalizedFields(next) {
  if (this.email) {
    this.email = String(this.email).trim().toLowerCase();
  }
  const cleanLc = this.leetcodeUsername ? String(this.leetcodeUsername).trim() : '';
  if (cleanLc) {
    this.leetcodeUsername = cleanLc;
    this.leetcodeUsernameLower = cleanLc.toLowerCase();
  } else {
    this.leetcodeUsername = null;
    this.leetcodeUsernameLower = undefined;
  }
  next();
});

userSchema.index({ section: 1 });
userSchema.index({ batch: 1 });
userSchema.index({ leetcodeUsernameLower: 1 }, { unique: true, sparse: true });

export default mongoose.model('User', userSchema);
