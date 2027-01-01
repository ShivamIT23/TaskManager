const express = require("express");
const crypto = require("crypto");
const Organization = require("../models/Organization");
const User = require("../models/User");
const Task = require("../models/Task");
const Invitation = require("../models/Invitation");
const ActivityLog = require("../models/ActivityLog");
const auth = require("../middlewares/auth");
const { checkPermission } = require("../middlewares/roleCheck");
const { ROLES, canManageRole, ROLE_HIERARCHY } = require("../utils/permissions");
const logActivity = require("../utils/logActivity");
const sendEmail = require("../utils/sendEmail");
const { escapeRegex, escapeHtml } = require("../utils/security");
const mongoose = require("mongoose");

const router = express.Router();
router.use(auth);

// GET /api/org - Organization overview
router.get("/", async (req, res) => {
  try {
    const memberCount = await User.countDocuments({
      organizationId: req.user.organizationId,
      isActive: true,
    });
    const taskCount = await Task.countDocuments({
      organizationId: req.user.organizationId,
    });
    const pendingInviteCount = await Invitation.countDocuments({
      organizationId: req.user.organizationId,
      status: "pending",
    });

    return res.json({
      organization: req.org,
      stats: {
        memberCount,
        taskCount,
        pendingInviteCount,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load organization" });
  }
});

// PATCH /api/org - Update org info & governance settings
router.patch("/", checkPermission("org:update"), async (req, res) => {
  try {
    const {
      name,
      industry,
      allowedDomain,
      allowDomainAutoJoin,
      settings,
    } = req.body;

    const org = await Organization.findById(req.user.organizationId);
    if (!org) return res.status(404).json({ message: "Organization not found" });

    if (typeof name === "string" && name.trim()) org.name = name.trim();
    if (typeof industry === "string") org.industry = industry.trim();
    if (typeof allowedDomain === "string") {
      org.allowedDomain = allowedDomain.trim().toLowerCase();
    }
    if (typeof allowDomainAutoJoin === "boolean") {
      org.allowDomainAutoJoin = allowDomainAutoJoin;
    }
    if (settings && typeof settings === "object") {
      org.settings = {
        ...org.settings,
        ...(typeof settings.requireApprovalForUpdate === "boolean"
          ? { requireApprovalForUpdate: settings.requireApprovalForUpdate }
          : {}),
        ...(typeof settings.requireApprovalForDelete === "boolean"
          ? { requireApprovalForDelete: settings.requireApprovalForDelete }
          : {}),
        ...(typeof settings.allowMembersToCreateTasks === "boolean"
          ? { allowMembersToCreateTasks: settings.allowMembersToCreateTasks }
          : {}),
      };
    }

    await org.save();

    await logActivity({
      organizationId: org._id,
      actor: req.user,
      action: "organization.updated",
      entityType: "organization",
      entityId: org._id,
      entityLabel: org.name,
      details: `${req.user.fullName} updated organization settings`,
    });

    return res.json({ message: "Organization updated", organization: org });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update organization" });
  }
});

// POST /api/org/rotate-invite-code
router.post(
  "/rotate-invite-code",
  checkPermission("org:update"),
  async (req, res) => {
    try {
      const org = await Organization.findById(req.user.organizationId);
      if (!org) return res.status(404).json({ message: "Organization not found" });

      org.inviteCode = Organization.generateInviteCode();
      await org.save();

      await logActivity({
        organizationId: org._id,
        actor: req.user,
        action: "organization.invite_code_rotated",
        entityType: "organization",
        entityId: org._id,
        entityLabel: org.name,
        details: `${req.user.fullName} rotated the organization invite code`,
      });

      return res.json({
        message: "Invite code rotated",
        inviteCode: org.inviteCode,
      });
    } catch (err) {
      return res.status(500).json({ message: "Failed to rotate invite code" });
    }
  }
);

// GET /api/org/members
router.get("/members", async (req, res) => {
  try {
    const { search = "", role = "all" } = req.query;
    const filter = { organizationId: req.user.organizationId };
    if (role !== "all" && ROLES.includes(role)) {
      filter.role = role;
    }
    if (search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ username: regex }, { fullName: regex }, { email: regex }];
    }

    const members = await User.find(filter)
      .select("username fullName email role jobTitle avatarColor isActive lastLoginAt createdAt")
      .sort({ isActive: -1, createdAt: 1 })
      .lean();

    members.sort(
      (a, b) => (ROLE_HIERARCHY[b.role] || 0) - (ROLE_HIERARCHY[a.role] || 0)
    );

    return res.json(members);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch members" });
  }
});

// PATCH /api/org/members/:memberId/role
router.patch(
  "/members/:memberId/role",
  checkPermission("org:manage-roles"),
  async (req, res) => {
    try {
      const { role } = req.body;
      if (!ROLES.includes(role)) {
        return res.status(400).json({ message: "Invalid role specified" });
      }

      const member = await User.findOne({
        _id: req.params.memberId,
        organizationId: req.user.organizationId,
      });
      if (!member) {
        return res.status(404).json({ message: "Member not found in organization" });
      }

      if (member.role === "owner" && req.user.role !== "owner") {
        return res.status(403).json({ message: "Only an owner can modify another owner" });
      }

      if (!canManageRole(req.user.role, member.role) || !canManageRole(req.user.role, role)) {
        return res.status(403).json({ message: "Insufficient permissions to assign this role" });
      }

      if (member.role === "owner" && role !== "owner") {
        const ownerCount = await User.countDocuments({
          organizationId: req.user.organizationId,
          role: "owner",
          isActive: true,
        });
        if (ownerCount <= 1) {
          return res
            .status(400)
            .json({ message: "Cannot demote the last active owner" });
        }
      }

      const oldRole = member.role;
      member.role = role;
      await member.save();

      // Post-write guard to prevent concurrent demotions leaving zero active owners
      if (oldRole === "owner" && role !== "owner") {
        const remainingOwners = await User.countDocuments({
          organizationId: req.user.organizationId,
          role: "owner",
          isActive: true,
        });
        if (remainingOwners < 1) {
          member.role = "owner";
          await member.save();
          return res
            .status(400)
            .json({ message: "Cannot demote the last active owner" });
        }
      }

      await logActivity({
        organizationId: req.user.organizationId,
        actor: req.user,
        action: "member.role_updated",
        entityType: "user",
        entityId: member._id,
        entityLabel: member.fullName || member.username,
        details: `Changed role from ${oldRole} to ${role}`,
      });

      return res.json({ message: "Member role updated", member });
    } catch (err) {
      return res.status(500).json({ message: "Failed to update role" });
    }
  }
);

// PATCH /api/org/members/:memberId/status
router.patch(
  "/members/:memberId/status",
  checkPermission("org:manage-members"),
  async (req, res) => {
    try {
      const { isActive } = req.body;
      if (typeof isActive !== "boolean") {
        return res.status(400).json({ message: "isActive boolean is required" });
      }

      const member = await User.findOne({
        _id: req.params.memberId,
        organizationId: req.user.organizationId,
      });
      if (!member) {
        return res.status(404).json({ message: "Member not found" });
      }
      if (member._id.toString() === req.user.userId) {
        return res.status(400).json({ message: "You cannot deactivate yourself" });
      }
      if (member.role === "owner" && req.user.role !== "owner") {
        return res.status(403).json({ message: "Only an owner can deactivate an owner" });
      }

      member.isActive = isActive;
      await member.save();

      await logActivity({
        organizationId: req.user.organizationId,
        actor: req.user,
        action: isActive ? "member.reactivated" : "member.deactivated",
        entityType: "user",
        entityId: member._id,
        entityLabel: member.fullName || member.username,
        details: `${req.user.fullName} ${isActive ? "reactivated" : "deactivated"} ${member.username}`,
      });

      return res.json({
        message: `Member ${isActive ? "reactivated" : "deactivated"}`,
        member,
      });
    } catch (err) {
      return res.status(500).json({ message: "Failed to update member status" });
    }
  }
);

// GET /api/org/invitations
router.get("/invitations", checkPermission("org:invite"), async (req, res) => {
  try {
    const invitations = await Invitation.find({
      organizationId: req.user.organizationId,
    })
      .sort({ createdAt: -1 })
      .lean();
    return res.json(invitations);
  } catch (err) {
    return res.status(500).json({ message: "Failed to load invitations" });
  }
});

// POST /api/org/invitations
router.post("/invitations", checkPermission("org:invite"), async (req, res) => {
  try {
    const { email, role = "member" } = req.body;
    if (!email || !email.trim()) {
      return res.status(400).json({ message: "Email is required" });
    }
    const allowedInviteRoles = ["admin", "manager", "member", "viewer"];
    if (!allowedInviteRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid invitation role" });
    }

    if (
      req.user.role === "manager" &&
      !["member", "viewer"].includes(role)
    ) {
      return res
        .status(403)
        .json({ message: "Managers can only invite members or viewers" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingMember = await User.findOne({
      email: normalizedEmail,
      organizationId: req.user.organizationId,
    });
    if (existingMember) {
      return res
        .status(409)
        .json({ message: "This user is already a member of your organization" });
    }

    const token = crypto.randomBytes(16).toString("hex");
    const invitation = await Invitation.create({
      organizationId: req.user.organizationId,
      email: normalizedEmail,
      role,
      token,
      invitedBy: req.user.userId,
      invitedByName: req.user.fullName,
    });

    const primaryFrontendUrl = (
      process.env.FRONTEND_URL?.split(",")[0] || "http://localhost:3000"
    )
      .trim()
      .replace(/\/+$/, "");
    const inviteUrl = `${primaryFrontendUrl}/signup?inviteToken=${token}&email=${encodeURIComponent(normalizedEmail)}`;

    await sendEmail(
      normalizedEmail,
      `You're invited to join ${req.org.name} on TaskSignOff`,
      `<p><b>${escapeHtml(req.user.fullName)}</b> invited you to join <b>${escapeHtml(req.org.name)}</b> as a <b>${escapeHtml(role)}</b>.</p><p><a href="${escapeHtml(inviteUrl)}">Accept Invitation</a></p>`,
      req.org.name
    );

    await logActivity({
      organizationId: req.user.organizationId,
      actor: req.user,
      action: "invitation.created",
      entityType: "invitation",
      entityId: invitation._id,
      entityLabel: normalizedEmail,
      details: `Invited ${normalizedEmail} as ${role}`,
    });

    return res.status(201).json({
      message: "Invitation created",
      invitation,
      inviteUrl,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to create invitation" });
  }
});

// DELETE /api/org/invitations/:id
router.delete(
  "/invitations/:id",
  checkPermission("org:invite"),
  async (req, res) => {
    try {
      const invitation = await Invitation.findOne({
        _id: req.params.id,
        organizationId: req.user.organizationId,
      });
      if (!invitation) {
        return res.status(404).json({ message: "Invitation not found" });
      }
      invitation.status = "revoked";
      await invitation.save();

      await logActivity({
        organizationId: req.user.organizationId,
        actor: req.user,
        action: "invitation.revoked",
        entityType: "invitation",
        entityId: invitation._id,
        entityLabel: invitation.email,
        details: `Revoked invitation for ${invitation.email}`,
      });

      return res.json({ message: "Invitation revoked" });
    } catch (err) {
      return res.status(500).json({ message: "Failed to revoke invitation" });
    }
  }
);

// GET /api/org/audit-logs
router.get("/audit-logs", checkPermission("org:audit-logs"), async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || "50", 10), 200);
    const logs = await ActivityLog.find({
      organizationId: req.user.organizationId,
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return res.json(logs);
  } catch (err) {
    return res.status(500).json({ message: "Failed to load audit logs" });
  }
});

// GET /api/org/analytics - Aggregated in MongoDB via $facet (scalable for large task histories)
router.get("/analytics", checkPermission("org:analytics"), async (req, res) => {
  try {
    const orgObjectId = new mongoose.Types.ObjectId(req.user.organizationId);
    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setHours(0, 0, 0, 0);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [[facet], members] = await Promise.all([
      Task.aggregate([
        { $match: { organizationId: orgObjectId } },
        {
          $facet: {
            totals: [
              {
                $group: {
                  _id: null,
                  totalTasks: { $sum: 1 },
                  completedTasks: {
                    $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
                  },
                  overdueTasks: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            { $ne: ["$status", "completed"] },
                            { $lt: ["$dueDate", now] },
                          ],
                        },
                        1,
                        0,
                      ],
                    },
                  },
                  pendingApprovals: {
                    $sum: {
                      $cond: [
                        { $in: ["$pendingAction.action", ["update", "delete"]] },
                        1,
                        0,
                      ],
                    },
                  },
                },
              },
            ],
            byStatus: [
              {
                $group: {
                  _id: {
                    $cond: [{ $eq: ["$status", "pending"] }, "todo", "$status"],
                  },
                  count: { $sum: 1 },
                },
              },
            ],
            byPriority: [
              { $group: { _id: "$priority", count: { $sum: 1 } } },
            ],
            byAssignee: [
              {
                $group: {
                  _id: "$assignedTo",
                  total: { $sum: 1 },
                  completed: {
                    $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
                  },
                  inProgress: {
                    $sum: {
                      $cond: [
                        { $in: ["$status", ["in-progress", "review"]] },
                        1,
                        0,
                      ],
                    },
                  },
                  overdue: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            { $ne: ["$status", "completed"] },
                            { $lt: ["$dueDate", now] },
                          ],
                        },
                        1,
                        0,
                      ],
                    },
                  },
                },
              },
            ],
            createdTrend: [
              { $match: { createdAt: { $gte: sevenDaysAgo } } },
              {
                $group: {
                  _id: {
                    $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
            completedTrend: [
              { $match: { completedAt: { $gte: sevenDaysAgo } } },
              {
                $group: {
                  _id: {
                    $dateToString: { format: "%Y-%m-%d", date: "$completedAt" },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
      ]),
      User.find({ organizationId: orgObjectId, isActive: true })
        .select("username fullName role avatarColor")
        .lean(),
    ]);

    const totals = facet?.totals?.[0] || {
      totalTasks: 0,
      completedTasks: 0,
      overdueTasks: 0,
      pendingApprovals: 0,
    };

    const statusCounts = {
      todo: 0,
      "in-progress": 0,
      review: 0,
      blocked: 0,
      completed: 0,
    };
    for (const row of facet?.byStatus || []) {
      if (statusCounts[row._id] !== undefined) statusCounts[row._id] = row.count;
    }

    const priorityCounts = { urgent: 0, high: 0, medium: 0, low: 0 };
    for (const row of facet?.byPriority || []) {
      if (priorityCounts[row._id] !== undefined)
        priorityCounts[row._id] = row.count;
    }

    const assigneeStats = new Map(
      (facet?.byAssignee || []).map((row) => [String(row._id), row])
    );
    const workload = members
      .map((m) => {
        const s = assigneeStats.get(m._id.toString()) || {};
        return {
          userId: m._id.toString(),
          name: m.fullName || m.username,
          username: m.username,
          role: m.role,
          avatarColor: m.avatarColor,
          total: s.total || 0,
          completed: s.completed || 0,
          inProgress: s.inProgress || 0,
          overdue: s.overdue || 0,
        };
      })
      .sort((a, b) => b.total - a.total);

    const createdMap = new Map(
      (facet?.createdTrend || []).map((r) => [r._id, r.count])
    );
    const completedMap = new Map(
      (facet?.completedTrend || []).map((r) => [r._id, r.count])
    );
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);
      const isoKey = day.toISOString().slice(0, 10);
      trend.push({
        label: day.toLocaleDateString("en-US", { weekday: "short" }),
        created: createdMap.get(isoKey) || 0,
        completed: completedMap.get(isoKey) || 0,
      });
    }

    return res.json({
      summary: {
        totalTasks: totals.totalTasks,
        completedTasks: totals.completedTasks,
        inProgressTasks: statusCounts["in-progress"] + statusCounts.review,
        blockedTasks: statusCounts.blocked,
        overdueTasks: totals.overdueTasks,
        pendingApprovals: totals.pendingApprovals,
        completionRate:
          totals.totalTasks > 0
            ? Math.round((totals.completedTasks / totals.totalTasks) * 100)
            : 0,
        activeMembers: members.length,
      },
      statusCounts,
      priorityCounts,
      workload,
      trend,
    });
  } catch (err) {
    console.error("analytics error:", err);
    return res.status(500).json({ message: "Failed to load analytics" });
  }
});

module.exports = router;
