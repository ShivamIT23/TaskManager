const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Organization = require("../models/Organization");
const User = require("../models/User");
const Invitation = require("../models/Invitation");
const Notification = require("../models/Notification");
const auth = require("../middlewares/auth");
const { getPermissionsForRole } = require("../utils/permissions");
const logActivity = require("../utils/logActivity");
const { createRateLimiter } = require("../utils/rateLimit");

const router = express.Router();

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: "Too many authentication attempts. Please try again later.",
});

function slugify(name) {
  return String(name || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function signToken(user, org) {
  return jwt.sign(
    {
      userId: user._id.toString(),
      organizationId: org._id.toString(),
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function sanitizeUser(user) {
  return {
    _id: user._id,
    username: user.username,
    fullName: user.fullName || user.username,
    jobTitle: user.jobTitle || "Team Member",
    email: user.email,
    role: user.role,
    avatarColor: user.avatarColor,
    organizationId: user.organizationId,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
  };
}

function sanitizeOrg(org) {
  return {
    _id: org._id,
    name: org.name,
    slug: org.slug,
    industry: org.industry,
    plan: org.plan,
    maxMembers: org.maxMembers,
    inviteCode: org.inviteCode,
    allowedDomain: org.allowedDomain,
    allowDomainAutoJoin: org.allowDomainAutoJoin,
    settings: org.settings,
    createdAt: org.createdAt,
  };
}

// POST /api/auth/register-org - Create a brand new organization & owner account
router.post("/register-org", authLimiter, async (req, res) => {
  try {
    const {
      orgName,
      industry = "Technology",
      username,
      fullName = "",
      jobTitle = "Founder & Owner",
      email,
      password,
    } = req.body;

    if (!orgName || !username || !email || !password) {
      return res.status(400).json({
        message: "Organization name, username, email, and password are required",
      });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    let baseSlug = slugify(orgName) || "workspace";
    let slug = baseSlug;
    let counter = 1;
    while (await Organization.exists({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const org = await Organization.create({
      name: orgName.trim(),
      slug,
      industry: industry.trim() || "Technology",
      inviteCode: Organization.generateInviteCode(),
    });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: username.trim(),
      fullName: (fullName || username).trim(),
      jobTitle: jobTitle.trim() || "Founder & Owner",
      email: normalizedEmail,
      password: hashedPassword,
      organizationId: org._id,
      role: "owner",
      lastLoginAt: new Date(),
    });

    org.createdBy = user._id;
    await org.save();

    await logActivity({
      organizationId: org._id,
      actor: {
        userId: user._id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
      },
      action: "organization.created",
      entityType: "organization",
      entityId: org._id,
      entityLabel: org.name,
      details: `${user.fullName} created organization "${org.name}"`,
    });

    const token = signToken(user, org);
    return res.status(201).json({
      message: "Organization created successfully",
      token,
      user: sanitizeUser(user),
      organization: sanitizeOrg(org),
      permissions: getPermissionsForRole(user.role),
    });
  } catch (err) {
    console.error("register-org error:", err);
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "Organization or user already exists" });
    }
    return res.status(500).json({ message: "Server error creating organization" });
  }
});

// Shared invite registration handler (reused by /register-invite and legacy /register)
async function handleInviteRegistration(req, res) {
  try {
    const {
      inviteCode,
      inviteToken,
      username,
      fullName = "",
      jobTitle = "Team Member",
      email,
      password,
    } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Username, email, and password are required",
      });
    }
    if (!inviteCode && !inviteToken) {
      return res.status(400).json({
        message: "An organization invite code or invitation token is required",
      });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    let org = null;
    let assignedRole = "member";
    let invitationDoc = null;

    if (inviteToken) {
      invitationDoc = await Invitation.findOne({
        token: inviteToken.trim(),
        status: "pending",
      });
      if (!invitationDoc || invitationDoc.expiresAt < new Date()) {
        return res
          .status(400)
          .json({ message: "Invitation token is invalid or expired" });
      }
      if (invitationDoc.email !== normalizedEmail) {
        return res.status(403).json({
          message: `This invitation was sent to ${invitationDoc.email}`,
        });
      }
      org = await Organization.findById(invitationDoc.organizationId);
      assignedRole = invitationDoc.role || "member";
    } else if (inviteCode) {
      org = await Organization.findOne({
        inviteCode: inviteCode.trim().toUpperCase(),
      });
      if (!org) {
        return res
          .status(400)
          .json({ message: "Invalid organization invite code" });
      }
      assignedRole = "member";
    }

    if (!org) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const memberCount = await User.countDocuments({
      organizationId: org._id,
      isActive: true,
    });
    if (memberCount >= org.maxMembers) {
      return res
        .status(403)
        .json({ message: "Organization member limit reached" });
    }

    const existingUsername = await User.findOne({
      organizationId: org._id,
      username: username.trim(),
    });
    if (existingUsername) {
      return res
        .status(409)
        .json({ message: "Username is already taken in this organization" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: username.trim(),
      fullName: (fullName || username).trim(),
      jobTitle: jobTitle.trim() || "Team Member",
      email: normalizedEmail,
      password: hashedPassword,
      organizationId: org._id,
      role: assignedRole,
      lastLoginAt: new Date(),
    });

    // Post-insert seat guard to prevent concurrent signups exceeding maxMembers
    const finalCount = await User.countDocuments({
      organizationId: org._id,
      isActive: true,
    });
    if (finalCount > org.maxMembers) {
      await User.findByIdAndDelete(user._id);
      return res
        .status(403)
        .json({ message: "Organization member limit reached" });
    }

    if (invitationDoc) {
      invitationDoc.status = "accepted";
      await invitationDoc.save();
    }

    await logActivity({
      organizationId: org._id,
      actor: {
        userId: user._id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
      },
      action: "member.joined",
      entityType: "user",
      entityId: user._id,
      entityLabel: user.fullName,
      details: `${user.fullName} joined the organization as ${assignedRole}`,
    });

    const token = signToken(user, org);
    return res.status(201).json({
      message: `Joined ${org.name} successfully`,
      token,
      user: sanitizeUser(user),
      organization: sanitizeOrg(org),
      permissions: getPermissionsForRole(user.role),
    });
  } catch (err) {
    console.error("register-invite error:", err);
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "User already exists in this organization" });
    }
    return res.status(500).json({ message: "Server error joining organization" });
  }
}

// POST /api/auth/register-invite - Join an existing organization using inviteCode or invitation token
router.post("/register-invite", authLimiter, handleInviteRegistration);

// Legacy register route (creates personal workspace as owner if no inviteCode provided)
router.post("/register", authLimiter, async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      orgName,
      inviteCode,
      inviteToken,
      fullName,
      jobTitle,
    } = req.body;

    if (inviteCode || inviteToken) {
      return handleInviteRegistration(req, res);
    }

    const derivedOrgName = (orgName || `${username || "My"}'s Workspace`).trim();
    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: "Username, email, and password are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    let baseSlug = slugify(derivedOrgName) || "workspace";
    let slug = baseSlug;
    let counter = 1;
    while (await Organization.exists({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const org = await Organization.create({
      name: derivedOrgName,
      slug,
      inviteCode: Organization.generateInviteCode(),
    });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: username.trim(),
      fullName: (fullName || username).trim(),
      jobTitle: (jobTitle || "Founder & Owner").trim(),
      email: normalizedEmail,
      password: hashedPassword,
      organizationId: org._id,
      role: "owner",
      lastLoginAt: new Date(),
    });

    org.createdBy = user._id;
    await org.save();

    const token = signToken(user, org);
    return res.status(201).json({
      message: "User and workspace registered",
      token,
      user: sanitizeUser(user),
      organization: sanitizeOrg(org),
      permissions: getPermissionsForRole(user.role),
    });
  } catch (err) {
    console.error("register error:", err);
    return res.status(500).json({ message: "Server error during registration" });
  }
});

// POST /api/auth/login
router.post("/login", authLimiter, async (req, res) => {
  try {
    const { identifier, password, orgSlug } = req.body;
    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: "Email/username and password are required" });
    }

    const trimmed = identifier.trim();
    const query = {
      $or: [{ email: trimmed.toLowerCase() }, { username: trimmed }],
    };

    if (orgSlug && orgSlug.trim()) {
      const targetOrg = await Organization.findOne({
        slug: orgSlug.trim().toLowerCase(),
      });
      if (!targetOrg) {
        return res.status(401).json({ message: "Invalid organization workspace slug" });
      }
      query.organizationId = targetOrg._id;
    }

    const user = await User.findOne(query).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    if (!user.isActive) {
      return res
        .status(403)
        .json({ message: "Your account has been deactivated by an admin" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const org = await Organization.findById(user.organizationId);
    if (!org) {
      return res.status(404).json({ message: "Organization not found" });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signToken(user, org);
    return res.json({
      token,
      user: sanitizeUser(user),
      organization: sanitizeOrg(org),
      permissions: getPermissionsForRole(user.role),
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ message: "Server error during login" });
  }
});

// GET /api/auth/me - Current authenticated user, org, permissions, unread count
router.get("/me", auth, async (req, res) => {
  try {
    const unreadCount = await Notification.countDocuments({
      userId: req.user.userId,
      seen: false,
    });

    return res.json({
      user: {
        _id: req.user.userId,
        username: req.user.username,
        fullName: req.user.fullName,
        jobTitle: req.user.jobTitle,
        email: req.user.email,
        role: req.user.role,
        avatarColor: req.user.avatarColor,
        organizationId: req.user.organizationId,
      },
      organization: sanitizeOrg(req.org),
      permissions: getPermissionsForRole(req.user.role),
      unreadCount,
    });
  } catch (err) {
    console.error("auth/me error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

// GET /api/auth/users - Active users strictly inside the caller's organization
router.get("/users", auth, async (req, res) => {
  try {
    const users = await User.find({
      organizationId: req.user.organizationId,
      isActive: true,
    })
      .select("username fullName email role jobTitle avatarColor isActive lastLoginAt")
      .sort({ role: 1, fullName: 1, username: 1 })
      .lean();

    return res.json(users);
  } catch (err) {
    console.error("auth/users error:", err);
    return res.status(500).json({ message: "Server error fetching users" });
  }
});

module.exports = router;
