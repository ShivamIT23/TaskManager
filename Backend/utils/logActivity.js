const ActivityLog = require("../models/ActivityLog");

async function logActivity({
  organizationId,
  actor,
  action,
  entityType,
  entityId = "",
  entityLabel = "",
  details = "",
}) {
  try {
    await ActivityLog.create({
      organizationId,
      actorId: actor?.userId || null,
      actorName: actor?.fullName || actor?.username || "System",
      actorRole: actor?.role || "system",
      action,
      entityType,
      entityId: String(entityId || ""),
      entityLabel,
      details,
    });
  } catch (err) {
    console.error("Failed to write activity log:", err.message);
  }
}

module.exports = logActivity;
