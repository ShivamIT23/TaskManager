const mongoose = require("mongoose");

const ActivityLogSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    actorName: { type: String, required: true },
    actorRole: { type: String, default: "member" },
    action: { type: String, required: true },
    entityType: {
      type: String,
      enum: ["organization", "user", "invitation", "task"],
      required: true,
    },
    entityId: { type: String, default: "" },
    entityLabel: { type: String, default: "" },
    details: { type: String, default: "" },
  },
  { timestamps: true, collection: "tm_activitylogs" }
);

ActivityLogSchema.index({ organizationId: 1, createdAt: -1 });

module.exports = mongoose.model("ActivityLog", ActivityLogSchema);
