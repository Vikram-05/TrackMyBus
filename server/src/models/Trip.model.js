import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    busId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true, index: true },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
    status: {
      type: String,
      enum: ['NOT_STARTED', 'ACTIVE', 'ENDED'],
      default: 'ACTIVE',
      index: true,
    },
    qrScanEnabled: { type: Boolean, default: false },
    startedAt: { type: Date, default: Date.now },
    endedAt: Date,
    lastLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    boardedCount: { type: Number, default: 0 },
    expectedCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

tripSchema.index({ schoolId: 1, status: 1 });
tripSchema.index({ lastLocation: '2dsphere' });
tripSchema.index({ driverId: 1, status: 1 });

export const Trip = mongoose.model('Trip', tripSchema);