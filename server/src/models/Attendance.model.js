import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    type: { type: String, enum: ['CHECK_IN', 'CHECK_OUT'], required: true },
    method: { type: String, enum: ['QR', 'MANUAL'], default: 'QR' },
    scannedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

attendanceSchema.index({ tripId: 1, studentId: 1, type: 1 }, { unique: true });
attendanceSchema.index({ schoolId: 1, timestamp: -1 });

export const Attendance = mongoose.model('Attendance', attendanceSchema);