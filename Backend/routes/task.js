const express = require("express");
const Task = require("../models/Task");
const Organization = require("../models/Organization");
const User = require("../models/User");
const auth = require("../middlewares/auth");
const { hasPermission, ROLE_HIERARCHY } = require("../utils/permissions");
const sendEmail = require("../utils/sendEmail");
const {
  sendNotificationToUser,
  emitTaskEvent,
} = require("../utils/sendNotificationToUser");
const logActivity = require("../utils/logActivity");
const { escapeRegex, escapeHtml } = require("../utils/security");

const router = express.Router();
router.use(auth);

function canModifyTask(user, task) {
  if (!user || !task) return false;
  if (user.role === "viewer") return false;
  const isCreator = task.createdBy.toString() === user.userId;
  const isAssignee = task.assignedTo.toString() === user.userId;
  const canUpdateAny = hasPermission(user.role, "task:update-any");
  return canUpdateAny || isCreator || isAssignee;
}

const ALLOWED_STATUSES = [
  "todo",
  "pending",
  "in-progress",
  "review",
  "blocked",
  "completed",
];
const ALLOWED_PRIORITIES = ["urgent", "high", "medium", "low"];

// Helper: next human-readable org task key (e.g., TF-101)
async function generateTaskKey(orgId, orgSlug) {
  const updatedOrg = await Organization.findByIdAndUpdate(
    orgId,
    { $inc: { taskCounter: 1 } },
    { new: true }
  ).lean();
  const prefix = (orgSlug || "TF")
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 3)
    .toUpperCase() || "TF";
  return `${prefix}-${updatedOrg?.taskCounter || 101}`;
}

// GET /api/tasks - Flexible org-scoped task listing with filters
router.get("/", async (req, res) => {
  try {
    const {
      scope = "all",
      status = "all",
      priority = "all",
      assignedTo = "all",
      search = "",
      tag = "",
    } = req.query;

    const filter = { organizationId: req.user.organizationId };

    // Members only see tasks they're involved with unless role can read-all
    const canReadAll = hasPermission(req.user.role, "task:read-all");

    if (scope === "assigned-to-me") {
      filter.assignedTo = req.user.userId;
    } else if (scope === "assigned-by-me") {
      filter.createdBy = req.user.userId;
    } else if (scope === "pending-approval") {
      filter["pendingAction.action"] = { $in: ["update", "delete"] };
      if (!canReadAll) {
        filter.$or = [
          { assignedTo: req.user.userId },
          { createdBy: req.user.userId },
        ];
      }
    } else if (!canReadAll) {
      filter.$or = [
        { assignedTo: req.user.userId },
        { createdBy: req.user.userId },
      ];
    }

    if (status !== "all" && ALLOWED_STATUSES.includes(status)) {
      if (status === "todo") {
        filter.status = { $in: ["todo", "pending"] };
      } else {
        filter.status = status;
      }
    }
    if (priority !== "all" && ALLOWED_PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }
    if (assignedTo !== "all" && assignedTo.trim()) {
      filter.assignedTo = assignedTo.trim();
    }
    if (tag.trim()) {
      filter.tags = tag.trim().toLowerCase();
    }
    if (search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      const searchOr = [
        { title: regex },
        { description: regex },
        { taskKey: regex },
        { assignedToName: regex },
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
        delete filter.$or;
      } else {
        filter.$or = searchOr;
      }
    }

    const tasks = await Task.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return res.json(tasks);
  } catch (err) {
    console.error("GET /tasks error:", err);
    return res.status(500).json({ message: "Failed to load tasks" });
  }
});

// Legacy backward-compatible routes (never return 404 for empty list!)
router.get("/assigned-to-me", async (req, res) => {
  try {
    const tasks = await Task.find({
      organizationId: req.user.organizationId,
      assignedTo: req.user.userId,
    })
      .sort({ createdAt: -1 })
      .lean();
    return res.json(tasks);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/assigned-by-me", async (req, res) => {
  try {
    const tasks = await Task.find({
      organizationId: req.user.organizationId,
      createdBy: req.user.userId,
    })
      .sort({ createdAt: -1 })
      .lean();
    return res.json(tasks);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

// GET /api/tasks/:id - Full task detail within org
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    }).lean();

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const canReadAll = hasPermission(req.user.role, "task:read-all");
    const isRelated =
      task.createdBy.toString() === req.user.userId ||
      task.assignedTo.toString() === req.user.userId;

    if (!canReadAll && !isRelated) {
      return res.status(403).json({ message: "Access denied" });
    }

    return res.json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch task" });
  }
});

// POST /api/tasks - Create task in organization
router.post("/", async (req, res) => {
  try {
    const {
      title,
      description = "",
      dueDate,
      priority = "medium",
      status = "todo",
      assignedTo,
      assignedToName,
      tags = [],
      estimatedHours = 0,
      subtasks = [],
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Task title is required" });
    }
    if (!dueDate) {
      return res.status(400).json({ message: "Due date is required" });
    }
    if (!ALLOWED_PRIORITIES.includes(priority)) {
      return res.status(400).json({ message: "Invalid priority level" });
    }

    const canCreateAny = hasPermission(req.user.role, "task:create");
    const canCreateSelf =
      hasPermission(req.user.role, "task:create-self") &&
      req.org.settings?.allowMembersToCreateTasks !== false;

    if (!canCreateAny && !canCreateSelf) {
      return res
        .status(403)
        .json({ message: "You don't have permission to create tasks" });
    }

    let assignee = null;
    if (assignedTo) {
      assignee = await User.findOne({
        _id: assignedTo,
        organizationId: req.user.organizationId,
        isActive: true,
      });
    } else if (assignedToName) {
      assignee = await User.findOne({
        username: assignedToName,
        organizationId: req.user.organizationId,
        isActive: true,
      });
    } else {
      assignee = await User.findById(req.user.userId);
    }

    if (!assignee) {
      return res
        .status(400)
        .json({ message: "Assignee not found in your organization" });
    }

    // RBAC hierarchy checks
    if (!canCreateAny && assignee._id.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ message: "Members can only create tasks assigned to themselves" });
    }
    if (
      req.user.role === "manager" &&
      (ROLE_HIERARCHY[assignee.role] || 0) > ROLE_HIERARCHY.manager
    ) {
      return res
        .status(403)
        .json({ message: "Managers cannot assign tasks to admins or owners" });
    }

    const normalizedStatus = ALLOWED_STATUSES.includes(status) ? status : "todo";
    const taskKey = await generateTaskKey(req.user.organizationId, req.org.slug);

    const formattedSubtasks = Array.isArray(subtasks)
      ? subtasks
          .filter((s) => (typeof s === "string" ? s.trim() : s?.title?.trim()))
          .map((s) =>
            typeof s === "string"
              ? { title: s.trim(), completed: false }
              : { title: s.title.trim(), completed: Boolean(s.completed) }
          )
      : [];

    const task = await Task.create({
      organizationId: req.user.organizationId,
      taskKey,
      title: title.trim(),
      description: description.trim(),
      dueDate: new Date(dueDate),
      priority,
      status: normalizedStatus,
      tags: Array.isArray(tags)
        ? tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
        : [],
      estimatedHours: Number(estimatedHours) || 0,
      subtasks: formattedSubtasks,
      createdByName: req.user.fullName || req.user.username,
      createdBy: req.user.userId,
      assignedToName: assignee.fullName || assignee.username,
      assignedTo: assignee._id,
      completedAt: normalizedStatus === "completed" ? new Date() : null,
    });

    await logActivity({
      organizationId: req.user.organizationId,
      actor: req.user,
      action: "task.created",
      entityType: "task",
      entityId: task._id,
      entityLabel: `${task.taskKey} ${task.title}`,
      details: `Assigned to ${task.assignedToName} (${task.priority} priority)`,
    });

    if (assignee._id.toString() !== req.user.userId) {
      await sendNotificationToUser(req.app, assignee._id, {
        organizationId: req.user.organizationId,
        type: "task-assigned",
        taskId: task._id,
        taskKey: task.taskKey,
        message: `${req.user.fullName} assigned you ${task.taskKey}: "${task.title}"`,
      });
      sendEmail(
        assignee.email,
        `[${task.taskKey}] New task assigned: ${task.title}`,
        `<p><b>${escapeHtml(req.user.fullName)}</b> assigned you <b>${escapeHtml(task.taskKey)}: ${escapeHtml(task.title)}</b>.</p><p>Priority: ${escapeHtml(task.priority)}</p>`,
        req.org.name
      );
    }

    emitTaskEvent(req.app, req.user.organizationId, "task:created", task);
    return res.status(201).json(task);
  } catch (err) {
    console.error("POST /tasks error:", err);
    return res.status(500).json({ message: "Failed to create task" });
  }
});

// PATCH /api/tasks/:id/status - Fast direct status update with RBAC
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid task status" });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });

    const isCreator = task.createdBy.toString() === req.user.userId;
    const isAssignee = task.assignedTo.toString() === req.user.userId;
    const canStatusAny = hasPermission(req.user.role, "task:status-any");

    if (!canStatusAny && !isCreator && !isAssignee) {
      return res
        .status(403)
        .json({ message: "You don't have permission to update this task status" });
    }

    const oldStatus = task.status;
    task.status = status;
    task.completedAt = status === "completed" ? new Date() : null;
    await task.save();

    await logActivity({
      organizationId: req.user.organizationId,
      actor: req.user,
      action: "task.status_updated",
      entityType: "task",
      entityId: task._id,
      entityLabel: `${task.taskKey} ${task.title}`,
      details: `Status changed from ${oldStatus} to ${status}`,
    });

    const targetId = isAssignee ? task.createdBy : task.assignedTo;
    if (targetId.toString() !== req.user.userId) {
      await sendNotificationToUser(req.app, targetId, {
        organizationId: req.user.organizationId,
        type: "task-status",
        taskId: task._id,
        taskKey: task.taskKey,
        message: `${req.user.fullName} moved ${task.taskKey} to "${status.replace("-", " ")}"`,
      });
    }

    emitTaskEvent(req.app, req.user.organizationId, "task:updated", task);
    return res.json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update task status" });
  }
});

// PUT /api/tasks/:id - Edit task (direct or approval workflow per org policy)
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });

    const isCreator = task.createdBy.toString() === req.user.userId;
    const isAssignee = task.assignedTo.toString() === req.user.userId;
    const canUpdateAny = hasPermission(req.user.role, "task:update-any");

    if (!canUpdateAny && !isCreator && !isAssignee) {
      return res
        .status(403)
        .json({ message: "You don't have permission to edit this task" });
    }

    const updatePayload = {};
    if (req.body.title !== undefined) {
      const trimmed = String(req.body.title).trim();
      if (!trimmed) {
        return res.status(400).json({ message: "Task title cannot be empty" });
      }
      updatePayload.title = trimmed.slice(0, 180);
    }
    if (req.body.description !== undefined) {
      updatePayload.description = String(req.body.description).trim().slice(0, 5000);
    }
    if (req.body.priority !== undefined) {
      if (!ALLOWED_PRIORITIES.includes(req.body.priority)) {
        return res.status(400).json({ message: "Invalid priority level" });
      }
      updatePayload.priority = req.body.priority;
    }
    if (req.body.status !== undefined) {
      if (!ALLOWED_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid task status" });
      }
      updatePayload.status = req.body.status;
    }
    if (req.body.dueDate !== undefined) {
      const parsedDate = new Date(req.body.dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: "Invalid due date" });
      }
      updatePayload.dueDate = parsedDate;
    }
    if (req.body.estimatedHours !== undefined) {
      updatePayload.estimatedHours = Math.max(0, Number(req.body.estimatedHours) || 0);
    }
    if (req.body.actualHours !== undefined) {
      updatePayload.actualHours = Math.max(0, Number(req.body.actualHours) || 0);
    }
    if (Array.isArray(req.body.tags)) {
      updatePayload.tags = req.body.tags
        .map((t) => String(t).trim().toLowerCase())
        .filter(Boolean);
    }
    if (req.body.assignedTo) {
      const newAssignee = await User.findOne({
        _id: req.body.assignedTo,
        organizationId: req.user.organizationId,
        isActive: true,
      });
      if (!newAssignee) {
        return res
          .status(400)
          .json({ message: "Assignee not found in your organization" });
      }
      if (
        req.user.role === "manager" &&
        (ROLE_HIERARCHY[newAssignee.role] || 0) > ROLE_HIERARCHY.manager
      ) {
        return res
          .status(403)
          .json({ message: "Managers cannot assign tasks to admins or owners" });
      }
      if (
        req.user.role === "member" &&
        newAssignee._id.toString() !== req.user.userId
      ) {
        return res
          .status(403)
          .json({ message: "Members cannot reassign tasks to other users" });
      }
      updatePayload.assignedTo = newAssignee._id;
      updatePayload.assignedToName = newAssignee.fullName || newAssignee.username;
    }

    // If org policy requires approval and actor is not owner/admin/creator
    const requireApproval =
      req.org.settings?.requireApprovalForUpdate &&
      !canUpdateAny &&
      !isCreator;

    if (requireApproval) {
      task.pendingAction = {
        action: "update",
        requestedBy: req.user.userId,
        requestedByName: req.user.fullName,
        updateData: updatePayload,
        approved: false,
        createdAt: new Date(),
      };
      await task.save();

      await sendNotificationToUser(req.app, task.createdBy, {
        organizationId: req.user.organizationId,
        type: "update-request",
        taskId: task._id,
        taskKey: task.taskKey,
        message: `${req.user.fullName} requested an update on ${task.taskKey}: "${task.title}"`,
      });

      emitTaskEvent(req.app, req.user.organizationId, "task:updated", task);
      return res.json({
        message: "Update request submitted for approval",
        pendingApproval: true,
        task,
      });
    }

    Object.assign(task, updatePayload);
    if (updatePayload.status === "completed" && !task.completedAt) {
      task.completedAt = new Date();
    } else if (updatePayload.status && updatePayload.status !== "completed") {
      task.completedAt = null;
    }
    await task.save();

    await logActivity({
      organizationId: req.user.organizationId,
      actor: req.user,
      action: "task.updated",
      entityType: "task",
      entityId: task._id,
      entityLabel: `${task.taskKey} ${task.title}`,
      details: `${req.user.fullName} updated task details`,
    });

    const targetId = isCreator ? task.assignedTo : task.createdBy;
    if (targetId.toString() !== req.user.userId) {
      await sendNotificationToUser(req.app, targetId, {
        organizationId: req.user.organizationId,
        type: "task-updated",
        taskId: task._id,
        taskKey: task.taskKey,
        message: `${req.user.fullName} updated ${task.taskKey}: "${task.title}"`,
      });
    }

    emitTaskEvent(req.app, req.user.organizationId, "task:updated", task);
    return res.json({ message: "Task updated successfully", task });
  } catch (err) {
    console.error("PUT /tasks/:id error:", err);
    return res.status(500).json({ message: "Failed to update task" });
  }
});

// POST /api/tasks/:id/subtasks - Add a subtask
router.post("/:id/subtasks", async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Subtask title is required" });
    }
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (!canModifyTask(req.user, task)) {
      return res
        .status(403)
        .json({ message: "You don't have permission to modify subtasks on this task" });
    }

    task.subtasks.push({ title: title.trim(), completed: false });
    await task.save();
    emitTaskEvent(req.app, req.user.organizationId, "task:updated", task);
    return res.status(201).json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to add subtask" });
  }
});

// PATCH /api/tasks/:id/subtasks/:subtaskId - Toggle subtask
router.patch("/:id/subtasks/:subtaskId", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (!canModifyTask(req.user, task)) {
      return res
        .status(403)
        .json({ message: "You don't have permission to modify subtasks on this task" });
    }

    const subtask = task.subtasks.id(req.params.subtaskId);
    if (!subtask) return res.status(404).json({ message: "Subtask not found" });

    subtask.completed =
      typeof req.body.completed === "boolean"
        ? req.body.completed
        : !subtask.completed;
    subtask.completedAt = subtask.completed ? new Date() : null;
    await task.save();

    emitTaskEvent(req.app, req.user.organizationId, "task:updated", task);
    return res.json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update subtask" });
  }
});

// DELETE /api/tasks/:id/subtasks/:subtaskId
router.delete("/:id/subtasks/:subtaskId", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (!canModifyTask(req.user, task)) {
      return res
        .status(403)
        .json({ message: "You don't have permission to modify subtasks on this task" });
    }
    task.subtasks = task.subtasks.filter(
      (s) => s._id.toString() !== req.params.subtaskId
    );
    await task.save();
    emitTaskEvent(req.app, req.user.organizationId, "task:updated", task);
    return res.json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete subtask" });
  }
});

// POST /api/tasks/:id/comments - Add comment
router.post("/:id/comments", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment text is required" });
    }
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.comments.push({
      authorId: req.user.userId,
      authorName: req.user.fullName || req.user.username,
      authorRole: req.user.role,
      text: text.trim(),
      createdAt: new Date(),
    });
    await task.save();

    const notifyIds = new Set([
      task.createdBy.toString(),
      task.assignedTo.toString(),
    ]);
    notifyIds.delete(req.user.userId);
    for (const uid of notifyIds) {
      await sendNotificationToUser(req.app, uid, {
        organizationId: req.user.organizationId,
        type: "task-comment",
        taskId: task._id,
        taskKey: task.taskKey,
        message: `${req.user.fullName} commented on ${task.taskKey}: "${text.trim().slice(0, 60)}"`,
      });
    }

    emitTaskEvent(req.app, req.user.organizationId, "task:updated", task);
    return res.status(201).json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to add comment" });
  }
});

// DELETE /api/tasks/:id - Delete task or request deletion approval
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });

    const isCreator = task.createdBy.toString() === req.user.userId;
    const isAssignee = task.assignedTo.toString() === req.user.userId;
    const canDeleteAny = hasPermission(req.user.role, "task:delete-any");

    if (!canDeleteAny && !isCreator && !isAssignee) {
      return res
        .status(403)
        .json({ message: "You don't have permission to delete this task" });
    }

    const requireApproval =
      !canDeleteAny &&
      (req.org.settings?.requireApprovalForDelete !== false || !isCreator);

    if (requireApproval) {
      task.pendingAction = {
        action: "delete",
        requestedBy: req.user.userId,
        requestedByName: req.user.fullName,
        updateData: null,
        approved: false,
        createdAt: new Date(),
      };
      await task.save();

      const targetId = isCreator ? task.assignedTo : task.createdBy;
      await sendNotificationToUser(req.app, targetId, {
        organizationId: req.user.organizationId,
        type: "delete-request",
        taskId: task._id,
        taskKey: task.taskKey,
        message: `${req.user.fullName} requested to delete ${task.taskKey}: "${task.title}"`,
      });

      emitTaskEvent(req.app, req.user.organizationId, "task:updated", task);
      return res.json({
        message: "Delete request sent for approval",
        pendingApproval: true,
        task,
      });
    }

    await Task.findByIdAndDelete(task._id);

    await logActivity({
      organizationId: req.user.organizationId,
      actor: req.user,
      action: "task.deleted",
      entityType: "task",
      entityId: task._id,
      entityLabel: `${task.taskKey} ${task.title}`,
      details: `${req.user.fullName} deleted the task`,
    });

    emitTaskEvent(req.app, req.user.organizationId, "task:deleted", {
      _id: task._id.toString(),
      createdBy: task.createdBy,
      assignedTo: task.assignedTo,
    });
    return res.json({ message: "Task deleted successfully", deleted: true });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete task" });
  }
});

// POST /api/tasks/:id/approve - Approve pending update/delete request
router.post("/:id/approve", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!task || !task.pendingAction || !task.pendingAction.action) {
      return res.status(400).json({ message: "No pending action to approve" });
    }

    const { action, requestedBy, updateData } = task.pendingAction;
    const canApprove =
      hasPermission(req.user.role, "task:approve") ||
      task.createdBy.toString() === req.user.userId;

    if (!canApprove) {
      return res
        .status(403)
        .json({ message: "You are not authorized to approve this request" });
    }
    if (
      requestedBy &&
      requestedBy.toString() === req.user.userId &&
      !["owner", "admin"].includes(req.user.role)
    ) {
      return res
        .status(403)
        .json({ message: "You cannot approve your own request" });
    }

    if (action === "update") {
      if (updateData && typeof updateData === "object") {
        Object.assign(task, updateData);
      }
      task.pendingAction = { action: null, updateData: null, approved: false };
      await task.save();

      await logActivity({
        organizationId: req.user.organizationId,
        actor: req.user,
        action: "task.update_approved",
        entityType: "task",
        entityId: task._id,
        entityLabel: `${task.taskKey} ${task.title}`,
        details: `${req.user.fullName} approved task update`,
      });

      if (requestedBy) {
        await sendNotificationToUser(req.app, requestedBy, {
          organizationId: req.user.organizationId,
          type: "update-approved",
          taskId: task._id,
          taskKey: task.taskKey,
          message: `Your update request on ${task.taskKey} was approved by ${req.user.fullName}`,
        });
      }

      emitTaskEvent(req.app, req.user.organizationId, "task:updated", task);
      return res.json({ message: "Task update approved", task });
    }

    if (action === "delete") {
      await Task.findByIdAndDelete(task._id);

      await logActivity({
        organizationId: req.user.organizationId,
        actor: req.user,
        action: "task.delete_approved",
        entityType: "task",
        entityId: task._id,
        entityLabel: `${task.taskKey} ${task.title}`,
        details: `${req.user.fullName} approved task deletion`,
      });

      if (requestedBy) {
        await sendNotificationToUser(req.app, requestedBy, {
          organizationId: req.user.organizationId,
          type: "delete-approved",
          taskId: task._id,
          taskKey: task.taskKey,
          message: `Your delete request on ${task.taskKey} was approved by ${req.user.fullName}`,
        });
      }

      emitTaskEvent(req.app, req.user.organizationId, "task:deleted", {
        _id: task._id.toString(),
        createdBy: task.createdBy,
        assignedTo: task.assignedTo,
      });
      return res.json({ message: "Task deleted after approval", deleted: true });
    }

    return res.status(400).json({ message: "Invalid pending action" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to approve request" });
  }
});

// Unified reject handler
async function handleReject(req, res) {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!task || !task.pendingAction || !task.pendingAction.action) {
      return res.status(400).json({ message: "No pending request to reject" });
    }

    const canApprove =
      hasPermission(req.user.role, "task:approve") ||
      task.createdBy.toString() === req.user.userId;
    if (!canApprove) {
      return res.status(403).json({ message: "Not authorized to reject request" });
    }

    const { action, requestedBy } = task.pendingAction;
    task.pendingAction = { action: null, updateData: null, approved: false };
    await task.save();

    if (requestedBy) {
      await sendNotificationToUser(req.app, requestedBy, {
        organizationId: req.user.organizationId,
        type: `${action}-rejected`,
        taskId: task._id,
        taskKey: task.taskKey,
        message: `Your ${action} request on ${task.taskKey} was rejected by ${req.user.fullName}`,
      });
    }

    emitTaskEvent(req.app, req.user.organizationId, "task:updated", task);
    return res.json({ message: `${action} request rejected`, task });
  } catch (err) {
    return res.status(500).json({ message: "Failed to reject request" });
  }
}

router.post("/:id/reject", handleReject);
router.post("/:id/reject-update", handleReject);
router.post("/:id/reject-delete", handleReject);

module.exports = router;
