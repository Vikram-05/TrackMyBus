import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
    busId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', index: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    heading: Number,
    speed: Number,
    accuracy: Number,
    timestamp: { type: Date, default: Date.now, index: { expires: '30d' } },
  },
  { timestamps: false }
);

locationSchema.index({ location: '2dsphere' });

export const Location = mongoose.model('Location', locationSchema);