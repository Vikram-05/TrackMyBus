import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    name: { type: String, required: true, trim: true },
    grade: String,
    rollNumber: String,
    busId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', index: true },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
    stopId: { type: mongoose.Schema.Types.ObjectId },
    qrToken: { type: String, unique: true, index: true },
    parentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

studentSchema.index({ schoolId: 1, busId: 1 });

export const Student = mongoose.model('Student', studentSchema);