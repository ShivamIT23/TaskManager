const mongoose = require("mongoose");

const SubtaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { _id: true }
);

const CommentSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    authorName: { type: String, required: true },
    authorRole: { type: String, default: "member" },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const TaskSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    taskKey: { type: String, default: "", index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, default: "", trim: true, maxlength: 5000 },
    dueDate: { type: Date, required: true },
    priority: {
      type: String,
      enum: ["urgent", "high", "medium", "low"],
      default: "medium",
      required: true,
    },
    status: {
      type: String,
      enum: ["todo", "pending", "in-progress", "review", "blocked", "completed"],
      default: "todo",
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    estimatedHours: { type: Number, default: 0, min: 0 },
    actualHours: { type: Number, default: 0, min: 0 },
    subtasks: { type: [SubtaskSchema], default: [] },
    comments: { type: [CommentSchema], default: [] },
    createdByName: { type: String, required: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedToName: { type: String, required: true },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    completedAt: { type: Date, default: null },
    pendingAction: {
      action: {
        type: String,
        enum: ["update", "delete", null],
        default: null,
      },
      requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      requestedByName: { type: String, default: "" },
      updateData: { type: mongoose.Schema.Types.Mixed, default: null },
      approved: { type: Boolean, default: false },
      createdAt: { type: Date, default: null },
    },
  },
  { timestamps: true, collection: "tm_tasks" }
);

TaskSchema.index({ organizationId: 1, status: 1, priority: 1 });
TaskSchema.index({ organizationId: 1, assignedTo: 1 });
TaskSchema.index({ organizationId: 1, createdBy: 1 });

module.exports = mongoose.model("Task", TaskSchema);
