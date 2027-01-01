const mongoose = require("mongoose");

const AVATAR_COLORS = [
  "#2563eb",
  "#0f766e",
  "#7c3aed",
  "#be123c",
  "#c2410c",
  "#0369a1",
  "#4338ca",
  "#15803d",
];

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 40,
    },
    fullName: {
      type: String,
      trim: true,
      default: "",
      maxlength: 80,
    },
    jobTitle: {
      type: String,
      trim: true,
      default: "Team Member",
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ["owner", "admin", "manager", "member", "viewer"],
      default: "member",
    },
    avatarColor: {
      type: String,
      default: () =>
        AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "tm_users" }
);

// Unique username within each organization
UserSchema.index({ organizationId: 1, username: 1 }, { unique: true });

module.exports = mongoose.model("User", UserSchema);
