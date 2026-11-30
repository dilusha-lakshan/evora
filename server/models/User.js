import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    supabaseId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["student", "service_provider", "admin"],
      required: true,
    },
    authProvider: {
      type: String,
      enum: ["email", "google"],
      default: "email",
    },
    // Student fields (/register/student)
    firstName: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "student";
      },
    },
    lastName: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "student";
      },
    },
    // Service Provider fields (/register/service-provider)
    businessName: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "service_provider" && this.authProvider === "email";
      },
    },
    contactPerson: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "service_provider" && this.authProvider === "email";
      },
    },
    agreedToTerms: {
      type: Boolean,
      required: true,
      default: false,
    },
    isProfileComplete: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);
export default User;