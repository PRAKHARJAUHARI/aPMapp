const rolePermissions = {
  admin: ["*"],
  managing_director: [
    "projects:view",
    "projects:view_all",
    "dashboard:view",
    "reports:view",
    "financial:view",
    "timeline:post",
  ],
  general_manager: [
    "projects:view",
    "projects:view_all",
    "project_progress:manage",
    "vendors:assign",
    "teams:monitor",
    "component_status:update",
    "timeline:post",
  ],
  senior_engineer: [
    "projects:view",
    "components:manage",
    "machines:manage",
    "updates:approve",
    "component_status:update",
    "timeline:post",
  ],
  engineer: ["projects:view", "progress:upload", "photos:upload", "timeline:post"],
  driver: ["projects:view", "logistics:update", "photos:delivery:upload", "timeline:post"],
  drawing_engineer: [
    "projects:view",
    "drawings:upload",
    "design_revisions:manage",
    "timeline:post",
  ],
  accounts: [
    "projects:view",
    "purchase_orders:upload",
    "vendor_payments:manage",
    "financial:view",
    "timeline:post",
  ],
  inventory_manager: ["projects:view", "inventory:track", "dispatch:track", "timeline:post"],
  quality_manager: [
    "projects:view",
    "inspection_reports:upload",
    "quality:approve",
    "component_status:update",
    "timeline:post",
  ],
  vendor: ["projects:view", "timeline:post"],
};

const documentViewRoles = {
  po: ["admin", "managing_director", "general_manager", "accounts"],
  drawing: ["admin", "drawing_engineer", "senior_engineer", "engineer"],
  quality: ["admin", "quality_manager", "senior_engineer", "general_manager"],
  general: [
    "admin",
    "managing_director",
    "general_manager",
    "senior_engineer",
    "engineer",
    "driver",
    "drawing_engineer",
    "accounts",
    "inventory_manager",
    "quality_manager",
    "vendor",
  ],
};

const documentUploadRoles = {
  po: ["admin", "accounts", "general_manager"],
  drawing: ["admin", "drawing_engineer", "senior_engineer"],
  quality: ["admin", "quality_manager", "senior_engineer"],
  general: [
    "admin",
    "managing_director",
    "general_manager",
    "senior_engineer",
    "engineer",
    "driver",
    "drawing_engineer",
    "accounts",
    "inventory_manager",
    "quality_manager",
    "vendor",
  ],
};

function getPermissionsForRoles(roleKeys) {
  const permissionSet = new Set();

  roleKeys.forEach((roleKey) => {
    const permissions = rolePermissions[roleKey] || [];
    permissions.forEach((permission) => permissionSet.add(permission));
  });

  return [...permissionSet];
}

function hasPermission(userPermissions, requiredPermission) {
  return userPermissions.includes("*") || userPermissions.includes(requiredPermission);
}

function hasRole(roleKeys, allowedRoles) {
  return roleKeys.some((role) => allowedRoles.includes(role));
}

function canViewDocument(roleKeys, documentType) {
  const allowedRoles = documentViewRoles[documentType] || [];
  return hasRole(roleKeys, allowedRoles);
}

function canUploadDocument(roleKeys, documentType) {
  const allowedRoles = documentUploadRoles[documentType] || [];
  return hasRole(roleKeys, allowedRoles);
}

module.exports = {
  rolePermissions,
  documentViewRoles,
  documentUploadRoles,
  getPermissionsForRoles,
  hasPermission,
  hasRole,
  canViewDocument,
  canUploadDocument,
};
