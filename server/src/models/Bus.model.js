import mongoose from 'mongoose';

const busSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    number: { type: String, required: true, trim: true },
    capacity: { type: Number, default: 40 },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', index: true },
    status: { type: String, enum: ['IDLE', 'ACTIVE', 'MAINTENANCE'], default: 'IDLE' },
    lastLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
  },
  { timestamps: true }
);

busSchema.index({ schoolId: 1, number: 1 }, { unique: true });
busSchema.index({ lastLocation: '2dsphere' });

export const Bus = mongoose.model('Bus', busSchema);