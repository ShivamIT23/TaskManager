const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    message: { type: String, required: true },
    type: { type: String, default: "info" },
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
    taskKey: { type: String, default: "" },
    seen: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "tm_notifications" }
);

module.exports = mongoose.model("Notification", notificationSchema);
