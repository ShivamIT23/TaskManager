const { hasPermission } = require("../utils/permissions");

function checkRole(roles = []) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Insufficient role permissions" });
    }
    next();
  };
}

function checkPermission(permission) {
  return (req, res, next) => {
    if (!req.user || !hasPermission(req.user.role, permission)) {
      return res
        .status(403)
        .json({ message: `Missing required permission: ${permission}` });
    }
    next();
  };
}

module.exports = checkRole;
module.exports.checkRole = checkRole;
module.exports.checkPermission = checkPermission;
