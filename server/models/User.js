const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    supabaseId: { type: String, required: true, unique: true },

    role: {
      type: String,
      enum: ['student', 'service_provider', 'admin'],
      required: true,
    },

    // Student fields
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },

    // Service provider fields
    businessName: { type: String, trim: true },
    contactPerson: { type: String, trim: true },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true },
    avatar: String,

    acceptedTerms: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    role: this.role,
    firstName: this.firstName,
    lastName: this.lastName,
    businessName: this.businessName,
    contactPerson: this.contactPerson,
    email: this.email,
    phone: this.phone,
    avatar: this.avatar,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);