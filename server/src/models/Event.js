import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 140 },
    description: { type: String, required: true, trim: true, minlength: 2, maxlength: 3000 },
    posterUrl: { type: String, default: null, maxlength: 1000000 },
    eventDate: { type: String, default: null, trim: true }, // YYYY-MM-DD (optional)
    eventTime: { type: String, default: null, trim: true }, // HH:MM (optional)
    venue: { type: String, default: null, trim: true, maxlength: 200 },
    additionalInfo: { type: String, default: null, trim: true, maxlength: 2000 },
    registrationLink: { type: String, default: null, trim: true, maxlength: 500 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

eventSchema.index({ eventDate: 1, createdAt: -1 });

export default mongoose.model('Event', eventSchema);
