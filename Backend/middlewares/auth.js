const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function auth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Single DB round-trip via populate
    const user = await User.findById(decoded.userId)
      .populate("organizationId")
      .lean();

    if (!user || !user.isActive) {
      return res
        .status(401)
        .json({ message: "Account is inactive or not found" });
    }

    const org = user.organizationId;
    if (!org || !org._id) {
      return res.status(401).json({ message: "Organization not found" });
    }

    req.user = {
      userId: user._id.toString(),
      organizationId: org._id.toString(),
      role: user.role,
      username: user.username,
      fullName: user.fullName || user.username,
      email: user.email,
      jobTitle: user.jobTitle,
      avatarColor: user.avatarColor,
    };
    req.org = org;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = auth;
