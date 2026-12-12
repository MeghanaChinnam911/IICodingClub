import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema(
  {
    order: { type: Number, required: true },
    lcNumber: { type: Number, required: true, unique: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    url: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    module: { type: Number, required: true, min: 1, max: 10 },
    moduleName: { type: String, required: true },
    primaryAlgorithm: { type: String, required: true },
  },
  { timestamps: true }
);

problemSchema.index({ module: 1, order: 1 });

export default mongoose.model('Problem', problemSchema);

