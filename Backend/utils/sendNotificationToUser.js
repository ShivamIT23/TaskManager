const Notification = require("../models/Notification");

async function sendNotificationToUser(app, userId, payload) {
  try {
    const io = app.get("io");
    const notification = await Notification.create({
      organizationId: payload.organizationId || undefined,
      userId,
      message: payload.message,
      type: payload.type || "info",
      taskId: payload.taskId || undefined,
      taskKey: payload.taskKey || "",
    });

    if (io) {
      io.to(`user:${userId.toString()}`).emit("notification", {
        ...notification.toObject(),
      });
    }
    return notification;
  } catch (err) {
    console.error("Failed to send notification:", err.message);
    return null;
  }
}

// Broadcast task updates only to authorized principals:
// roles with task:read-all (org:<id>:readers), the task creator, and the assignee.
function emitTaskEvent(app, organizationId, event, task, extraUserIds = []) {
  try {
    const io = app.get("io");
    if (!io || !organizationId) return;

    const rooms = new Set([`org:${organizationId.toString()}:readers`]);
    if (task?.createdBy) rooms.add(`user:${task.createdBy.toString()}`);
    if (task?.assignedTo) rooms.add(`user:${task.assignedTo.toString()}`);
    for (const uid of extraUserIds) {
      if (uid) rooms.add(`user:${uid.toString()}`);
    }

    io.to(Array.from(rooms)).emit(event, task);
  } catch (err) {
    console.error("Failed to emit task event:", err.message);
  }
}

module.exports = sendNotificationToUser;
module.exports.sendNotificationToUser = sendNotificationToUser;
module.exports.emitTaskEvent = emitTaskEvent;
