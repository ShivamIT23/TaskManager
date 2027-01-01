const express = require("express");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const Organization = require("../models/Organization");
const User = require("../models/User");
const Task = require("../models/Task");
const Invitation = require("../models/Invitation");
const ActivityLog = require("../models/ActivityLog");
const { createRateLimiter } = require("../utils/rateLimit");
const { escapeRegex } = require("../utils/security");

const router = express.Router();

const PLAN_CATALOG = {
  starter: {
    key: "starter",
    name: "Starter",
    monthlyPrice: 0,
    annualMonthlyPrice: 0,
    defaultMaxMembers: 5,
    tagline: "For small teams trying structured task management.",
    features: [
      "1 organization workspace",
      "Up to 5 active members",
      "Task creation & inline status updates",
      "Kanban board & list views",
      "Subtasks & comment threads",
    ],
  },
  growth: {
    key: "growth",
    name: "Growth",
    monthlyPrice: 19,
    annualMonthlyPrice: 15,
    defaultMaxMembers: 25,
    tagline: "For growing startups coordinating across pods.",
    features: [
      "Up to 25 active members",
      "Email & invite-code onboarding",
      "5-tier RBAC role hierarchy",
      "Real-time Socket.IO notifications",
      "Approval workflows for deletions",
    ],
  },
  enterprise: {
    key: "enterprise",
    name: "Business",
    monthlyPrice: 50,
    annualMonthlyPrice: 40,
    defaultMaxMembers: 250,
    tagline: "For serious organizations requiring control & visibility.",
    features: [
      "Up to 250 active members",
      "Full 5-tier RBAC governance & member deactivation",
      "Configurable update & delete approval policies",
      "Executive analytics, workload & 7-day trend",
      "Immutable compliance audit logs",
    ],
  },
};

const adminLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: "Too many admin login attempts. Please try again later.",
});

function safeEqualString(a, b) {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getOrgMonthlyValue(org) {
  const plan = PLAN_CATALOG[org.plan] || PLAN_CATALOG.starter;
  if (org.subscriptionStatus === "canceled") return 0;
  return org.billingCycle === "annual"
    ? plan.annualMonthlyPrice
    : plan.monthlyPrice;
}

function superAdminAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Admin authentication required" });
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.type !== "superadmin" || payload.role !== "superadmin") {
      return res.status(403).json({ message: "Super admin access required" });
    }
    req.admin = payload;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired admin token" });
  }
}

// POST /api/admin/login
router.post("/login", adminLoginLimiter, (req, res) => {
  const configuredEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.SUPER_ADMIN_PASSWORD;

  if (!configuredEmail || !configuredPassword) {
    return res.status(503).json({
      message:
        "Super admin credentials are not configured on the server. Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in Backend/.env.",
    });
  }

  const { email = "", password = "" } = req.body || {};
  const normalizedEmail = String(email).trim().toLowerCase();

  const emailMatches = safeEqualString(normalizedEmail, configuredEmail);
  const passwordMatches = safeEqualString(password, configuredPassword);

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ message: "Invalid admin credentials" });
  }

  const token = jwt.sign(
    {
      type: "superadmin",
      role: "superadmin",
      email: configuredEmail,
    },
    process.env.JWT_SECRET,
    { expiresIn: "12h" }
  );

  return res.json({
    token,
    admin: {
      email: configuredEmail,
      name: "Platform Super Admin",
      role: "superadmin",
    },
  });
});

// Protect all routes below
router.use(superAdminAuth);

// GET /api/admin/me
router.get("/me", (req, res) => {
  return res.json({
    admin: {
      email: req.admin.email,
      name: "Platform Super Admin",
      role: "superadmin",
    },
  });
});

// GET /api/admin/overview - Platform-wide dashboard KPIs & revenue summary
router.get("/overview", async (_req, res) => {
  try {
    const now = new Date();
    const [
      orgs,
      totalMembers,
      activeMembers,
      totalTasks,
      completedTasks,
      overdueTasks,
      pendingApprovals,
      pendingInvitations,
      recentLogs,
    ] = await Promise.all([
      Organization.find({}).sort({ createdAt: -1 }).lean(),
      User.countDocuments({}),
      User.countDocuments({ isActive: true }),
      Task.countDocuments({}),
      Task.countDocuments({ status: "completed" }),
      Task.countDocuments({
        status: { $ne: "completed" },
        dueDate: { $lt: now },
      }),
      Task.countDocuments({
        "pendingAction.action": { $in: ["update", "delete"] },
      }),
      Invitation.countDocuments({ status: "pending" }),
      ActivityLog.find({}).sort({ createdAt: -1 }).limit(12).lean(),
    ]);

    const planCounts = { starter: 0, growth: 0, enterprise: 0 };
    let mrr = 0;
    let activeSubscriptions = 0;
    for (const org of orgs) {
      const key = planCounts[org.plan] !== undefined ? org.plan : "starter";
      planCounts[key] += 1;
      const monthlyVal = getOrgMonthlyValue(org);
      mrr += monthlyVal;
      if (org.subscriptionStatus !== "canceled") activeSubscriptions += 1;
    }

    const memberCountsByOrg = await User.aggregate([
      { $group: { _id: "$organizationId", count: { $sum: 1 } } },
    ]);
    const taskCountsByOrg = await Task.aggregate([
      { $group: { _id: "$organizationId", count: { $sum: 1 } } },
    ]);
    const memberMap = new Map(memberCountsByOrg.map((r) => [String(r._id), r.count]));
    const taskMap = new Map(taskCountsByOrg.map((r) => [String(r._id), r.count]));

    const recentOrganizations = orgs.slice(0, 6).map((org) => ({
      _id: org._id,
      name: org.name,
      slug: org.slug,
      plan: org.plan,
      planName: (PLAN_CATALOG[org.plan] || PLAN_CATALOG.starter).name,
      subscriptionStatus: org.subscriptionStatus || "active",
      monthlyValue: getOrgMonthlyValue(org),
      memberCount: memberMap.get(String(org._id)) || 0,
      taskCount: taskMap.get(String(org._id)) || 0,
      createdAt: org.createdAt,
    }));

    return res.json({
      summary: {
        totalOrganizations: orgs.length,
        activeSubscriptions,
        totalMembers,
        activeMembers,
        totalTasks,
        completedTasks,
        overdueTasks,
        pendingApprovals,
        pendingInvitations,
        completionRate:
          totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        mrr,
        arr: mrr * 12,
      },
      planCounts,
      plans: Object.values(PLAN_CATALOG),
      recentOrganizations,
      recentLogs,
    });
  } catch (err) {
    console.error("admin overview error:", err);
    return res.status(500).json({ message: "Failed to load admin overview" });
  }
});

// GET /api/admin/organizations
router.get("/organizations", async (req, res) => {
  try {
    const { search = "", plan = "all" } = req.query;
    const filter = {};
    if (plan !== "all" && PLAN_CATALOG[plan]) {
      filter.plan = plan;
    }
    if (String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [{ name: regex }, { slug: regex }, { industry: regex }];
    }

    const [orgs, memberStats, taskStats, owners] = await Promise.all([
      Organization.find(filter).sort({ createdAt: -1 }).lean(),
      User.aggregate([
        {
          $group: {
            _id: "$organizationId",
            total: { $sum: 1 },
            active: { $sum: { $cond: ["$isActive", 1, 0] } },
          },
        },
      ]),
      Task.aggregate([
        {
          $group: {
            _id: "$organizationId",
            total: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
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
      ]),
      User.find({ role: "owner" })
        .select("organizationId fullName username email")
        .lean(),
    ]);

    const memberMap = new Map(memberStats.map((r) => [String(r._id), r]));
    const taskMap = new Map(taskStats.map((r) => [String(r._id), r]));
    const ownerMap = new Map();
    for (const o of owners) {
      const key = String(o.organizationId);
      if (!ownerMap.has(key)) ownerMap.set(key, o);
    }

    const enriched = orgs.map((org) => {
      const id = String(org._id);
      const m = memberMap.get(id) || { total: 0, active: 0 };
      const t = taskMap.get(id) || { total: 0, completed: 0, pendingApprovals: 0 };
      const owner = ownerMap.get(id) || null;
      const planInfo = PLAN_CATALOG[org.plan] || PLAN_CATALOG.starter;
      return {
        _id: org._id,
        name: org.name,
        slug: org.slug,
        industry: org.industry,
        plan: org.plan,
        planName: planInfo.name,
        billingCycle: org.billingCycle || "monthly",
        subscriptionStatus: org.subscriptionStatus || "active",
        monthlyValue: getOrgMonthlyValue(org),
        maxMembers: org.maxMembers,
        inviteCode: org.inviteCode,
        settings: org.settings,
        memberCount: m.total,
        activeMemberCount: m.active,
        taskCount: t.total,
        completedTaskCount: t.completed,
        pendingApprovalCount: t.pendingApprovals,
        owner: owner
          ? {
              name: owner.fullName || owner.username,
              email: owner.email,
            }
          : null,
        createdAt: org.createdAt,
      };
    });

    return res.json(enriched);
  } catch (err) {
    console.error("admin organizations error:", err);
    return res.status(500).json({ message: "Failed to load organizations" });
  }
});

// PATCH /api/admin/organizations/:id - Update plan, billing, or seat limit
router.patch("/organizations/:id", async (req, res) => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const { plan, billingCycle, subscriptionStatus, maxMembers } = req.body || {};

    if (plan !== undefined) {
      if (!PLAN_CATALOG[plan]) {
        return res.status(400).json({ message: "Invalid plan specified" });
      }
      org.plan = plan;
      if (maxMembers === undefined) {
        org.maxMembers = PLAN_CATALOG[plan].defaultMaxMembers;
      }
    }
    if (billingCycle !== undefined) {
      if (!["monthly", "annual"].includes(billingCycle)) {
        return res.status(400).json({ message: "Invalid billing cycle" });
      }
      org.billingCycle = billingCycle;
    }
    if (subscriptionStatus !== undefined) {
      if (!["active", "trialing", "past_due", "canceled"].includes(subscriptionStatus)) {
        return res.status(400).json({ message: "Invalid subscription status" });
      }
      org.subscriptionStatus = subscriptionStatus;
    }
    if (maxMembers !== undefined) {
      const parsed = Number(maxMembers);
      if (!Number.isFinite(parsed) || parsed < 1) {
        return res.status(400).json({ message: "maxMembers must be at least 1" });
      }
      org.maxMembers = Math.floor(parsed);
    }

    await org.save();

    return res.json({
      message: "Organization billing updated",
      organization: {
        ...org.toObject(),
        planName: (PLAN_CATALOG[org.plan] || PLAN_CATALOG.starter).name,
        monthlyValue: getOrgMonthlyValue(org),
      },
    });
  } catch (err) {
    console.error("admin patch org error:", err);
    return res.status(500).json({ message: "Failed to update organization" });
  }
});

// GET /api/admin/members
router.get("/members", async (req, res) => {
  try {
    const { search = "", role = "all", orgId = "all" } = req.query;
    const filter = {};
    if (role !== "all") filter.role = role;
    if (orgId !== "all" && orgId) filter.organizationId = orgId;
    if (String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [{ fullName: regex }, { username: regex }, { email: regex }];
    }

    const [members, orgs] = await Promise.all([
      User.find(filter)
        .select("username fullName email role jobTitle avatarColor organizationId isActive lastLoginAt createdAt")
        .sort({ createdAt: -1 })
        .limit(500)
        .lean(),
      Organization.find({}).select("name slug plan").lean(),
    ]);

    const orgMap = new Map(orgs.map((o) => [String(o._id), o]));

    return res.json(
      members.map((m) => {
        const org = orgMap.get(String(m.organizationId));
        return {
          ...m,
          organizationName: org?.name || "Unknown Org",
          organizationSlug: org?.slug || "",
          organizationPlan: org?.plan || "starter",
        };
      })
    );
  } catch (err) {
    console.error("admin members error:", err);
    return res.status(500).json({ message: "Failed to load members" });
  }
});

// GET /api/admin/tasks
router.get("/tasks", async (req, res) => {
  try {
    const { search = "", status = "all", priority = "all", orgId = "all" } = req.query;
    const filter = {};
    if (status !== "all") {
      filter.status = status === "todo" ? { $in: ["todo", "pending"] } : status;
    }
    if (priority !== "all") filter.priority = priority;
    if (orgId !== "all" && orgId) filter.organizationId = orgId;
    if (String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [
        { title: regex },
        { taskKey: regex },
        { assignedToName: regex },
        { createdByName: regex },
      ];
    }

    const [tasks, orgs] = await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }).limit(500).lean(),
      Organization.find({}).select("name slug").lean(),
    ]);

    const orgMap = new Map(orgs.map((o) => [String(o._id), o]));

    return res.json(
      tasks.map((t) => {
        const org = orgMap.get(String(t.organizationId));
        return {
          _id: t._id,
          taskKey: t.taskKey,
          title: t.title,
          status: t.status,
          priority: t.priority,
          dueDate: t.dueDate,
          assignedToName: t.assignedToName,
          createdByName: t.createdByName,
          organizationId: t.organizationId,
          organizationName: org?.name || "Unknown Org",
          organizationSlug: org?.slug || "",
          pendingAction: t.pendingAction?.action || null,
          subtasksCount: Array.isArray(t.subtasks) ? t.subtasks.length : 0,
          commentsCount: Array.isArray(t.comments) ? t.comments.length : 0,
          createdAt: t.createdAt,
        };
      })
    );
  } catch (err) {
    console.error("admin tasks error:", err);
    return res.status(500).json({ message: "Failed to load tasks" });
  }
});

// GET /api/admin/billing - Pricing plans, MRR/ARR & per-org subscription records
router.get("/billing", async (_req, res) => {
  try {
    const [orgs, memberCounts] = await Promise.all([
      Organization.find({}).sort({ createdAt: -1 }).lean(),
      User.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$organizationId", activeMembers: { $sum: 1 } } },
      ]),
    ]);

    const memberMap = new Map(memberCounts.map((r) => [String(r._id), r.activeMembers]));

    let mrr = 0;
    const planRevenue = { starter: 0, growth: 0, enterprise: 0 };
    const planCounts = { starter: 0, growth: 0, enterprise: 0 };

    const subscriptions = orgs.map((org) => {
      const planInfo = PLAN_CATALOG[org.plan] || PLAN_CATALOG.starter;
      const monthlyValue = getOrgMonthlyValue(org);
      const status = org.subscriptionStatus || "active";
      const cycle = org.billingCycle || "monthly";
      const created = new Date(org.createdAt);
      const nextRenewal = new Date(created);
      nextRenewal.setMonth(nextRenewal.getMonth() + (cycle === "annual" ? 12 : 1));
      while (nextRenewal < new Date()) {
        nextRenewal.setMonth(nextRenewal.getMonth() + (cycle === "annual" ? 12 : 1));
      }

      mrr += monthlyValue;
      if (planRevenue[org.plan] !== undefined) planRevenue[org.plan] += monthlyValue;
      if (planCounts[org.plan] !== undefined) planCounts[org.plan] += 1;

      return {
        organizationId: org._id,
        name: org.name,
        slug: org.slug,
        plan: org.plan,
        planName: planInfo.name,
        billingCycle: cycle,
        subscriptionStatus: status,
        monthlyPrice: monthlyValue,
        annualTotal: monthlyValue * 12,
        activeMembers: memberMap.get(String(org._id)) || 0,
        maxMembers: org.maxMembers,
        nextRenewalAt: nextRenewal.toISOString(),
        createdAt: org.createdAt,
      };
    });

    return res.json({
      summary: {
        mrr,
        arr: mrr * 12,
        paidOrganizations: subscriptions.filter((s) => s.monthlyPrice > 0).length,
        totalOrganizations: subscriptions.length,
        averageRevenuePerOrg:
          subscriptions.length > 0 ? Math.round(mrr / subscriptions.length) : 0,
        planRevenue,
        planCounts,
      },
      plans: Object.values(PLAN_CATALOG),
      subscriptions,
    });
  } catch (err) {
    console.error("admin billing error:", err);
    return res.status(500).json({ message: "Failed to load billing overview" });
  }
});

module.exports = router;
