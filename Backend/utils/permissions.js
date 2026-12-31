const ROLES = ["owner", "admin", "manager", "member", "viewer"];

const ROLE_HIERARCHY = {
  owner: 5,
  admin: 4,
  manager: 3,
  member: 2,
  viewer: 1,
};

const ROLE_PERMISSIONS = {
  owner: [
    "org:read",
    "org:update",
    "org:manage-billing",
    "org:manage-members",
    "org:manage-roles",
    "org:invite",
    "org:audit-logs",
    "org:analytics",
    "task:create",
    "task:read-all",
    "task:update-any",
    "task:status-any",
    "task:delete-any",
    "task:approve",
    "task:comment",
  ],
  admin: [
    "org:read",
    "org:update",
    "org:manage-members",
    "org:manage-roles",
    "org:invite",
    "org:audit-logs",
    "org:analytics",
    "task:create",
    "task:read-all",
    "task:update-any",
    "task:status-any",
    "task:delete-any",
    "task:approve",
    "task:comment",
  ],
  manager: [
    "org:read",
    "org:invite",
    "org:analytics",
    "task:create",
    "task:read-all",
    "task:update-own",
    "task:status-any",
    "task:delete-own",
    "task:approve",
    "task:comment",
  ],
  member: [
    "org:read",
    "task:create-self",
    "task:read-own",
    "task:update-own",
    "task:status-own",
    "task:request-delete",
    "task:comment",
  ],
  viewer: ["org:read", "task:read-all", "task:comment"],
};

function hasPermission(role, permission) {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes(permission);
}

function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || [];
}

function canManageRole(actorRole, targetRole) {
  if (actorRole === "owner") return true;
  if (actorRole === "admin") {
    return (ROLE_HIERARCHY[targetRole] || 0) < ROLE_HIERARCHY.admin;
  }
  return false;
}

module.exports = {
  ROLES,
  ROLE_HIERARCHY,
  ROLE_PERMISSIONS,
  hasPermission,
  getPermissionsForRole,
  canManageRole,
};
