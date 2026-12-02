import mongoose from 'mongoose';

const stopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    order: { type: Number, required: true },
    etaMinutes: Number,
  },
  { _id: true }
);

const routeSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    name: { type: String, required: true, trim: true },
    stops: [stopSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

routeSchema.index({ schoolId: 1, name: 1 });
routeSchema.index({ 'stops.location': '2dsphere' });

export const Route = mongoose.model('Route', routeSchema);