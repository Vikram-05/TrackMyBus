import mongoose from 'mongoose';

const parentStudentSchema = new mongoose.Schema(
  {
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    relation: { type: String, enum: ['FATHER', 'MOTHER', 'GUARDIAN'], default: 'GUARDIAN' },
  },
  { timestamps: true }
);

parentStudentSchema.index({ parentId: 1, studentId: 1 }, { unique: true });

export const ParentStudent = mongoose.model('ParentStudent', parentStudentSchema);