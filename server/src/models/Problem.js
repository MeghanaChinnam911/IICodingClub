import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema(
  {
    curriculum: {
      type: String,
      enum: ['beginner', 'advanced'],
      default: 'advanced',
      required: true,
    },
    entryKey: { type: String, required: true, unique: true },
    order: { type: Number, required: true },
    pdfNumber: { type: Number, default: null },
    lcNumber: { type: Number, required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    url: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    module: { type: Number, required: true, min: 1, max: 10 },
    moduleName: { type: String, required: true },
    subtopic: { type: String, default: null },
    subtopicOrder: { type: Number, default: 1 },
    primaryAlgorithm: { type: String, required: true },
  },
  { timestamps: true }
);

problemSchema.index({ curriculum: 1, module: 1, order: 1 });
problemSchema.index({ lcNumber: 1 });
problemSchema.index({ slug: 1 });

export default mongoose.model('Problem', problemSchema);
