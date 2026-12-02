import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', index: true },
    role: { type: String, enum: ['SCHOOL_ADMIN', 'DRIVER', 'PARENT'], required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    phone: { type: String, unique: true, sparse: true, trim: true },
    passwordHash: { type: String, select: false },
    googleId: { type: String, index: true, sparse: true },
    avatarUrl: String,
    fcmTokens: [String],
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

userSchema.index({ schoolId: 1, role: 1 });

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id,
    schoolId: this.schoolId,
    role: this.role,
    name: this.name,
    email: this.email,
    phone: this.phone,
    avatarUrl: this.avatarUrl,
  };
};

export const User = mongoose.model('User', userSchema);