const mongoose = require("mongoose");
const crypto = require("crypto");

function generateInviteCode() {
  // 6 bytes = 12 hex chars (48 bits of entropy)
  return crypto.randomBytes(6).toString("hex").toUpperCase();
}

const OrganizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    industry: { type: String, default: "Technology", trim: true },
    plan: {
      type: String,
      enum: ["starter", "growth", "enterprise"],
      default: "enterprise",
    },
    billingCycle: {
      type: String,
      enum: ["monthly", "annual"],
      default: "monthly",
    },
    subscriptionStatus: {
      type: String,
      enum: ["active", "trialing", "past_due", "canceled"],
      default: "active",
    },
    maxMembers: { type: Number, default: 250 },
    inviteCode: {
      type: String,
      unique: true,
      default: generateInviteCode,
    },
    taskCounter: { type: Number, default: 100 },
    allowedDomain: { type: String, default: "", trim: true, lowercase: true },
    allowDomainAutoJoin: { type: Boolean, default: false },
    settings: {
      requireApprovalForUpdate: { type: Boolean, default: false },
      requireApprovalForDelete: { type: Boolean, default: true },
      allowMembersToCreateTasks: { type: Boolean, default: true },
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "tm_organizations" }
);

OrganizationSchema.statics.generateInviteCode = generateInviteCode;

module.exports = mongoose.model("Organization", OrganizationSchema);
