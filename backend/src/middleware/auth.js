const { AppError } = require("./errorHandler");
const { verifyAccessToken } = require("../utils/tokenUtils");
const authRepository = require("../repositories/authRepository");
const { getPermissionsForRoles, hasPermission, hasRole } = require("../constants/rbac");

function getBearerToken(req) {
  const header = req.headers.authorization || "";
  if (!header.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  return header.slice(7).trim();
}

async function requireAuth(req, res, next) {
  try {
    const token = getBearerToken(req);
    if (!token) {
      throw new AppError("Authentication required", 401);
    }

    let decoded = null;
    try {
      decoded = verifyAccessToken(token);
    } catch (error) {
      throw new AppError("Invalid or expired access token", 401);
    }

    const user = await authRepository.findUserWithRoles(decoded.user_id);
    if (!user || user.is_deleted || !user.is_active) {
      throw new AppError("User account is inactive", 401);
    }

    const roleKeys = user.role_keys || [];
    const permissions = getPermissionsForRoles(roleKeys);

    req.user = {
      user_id: user.user_id,
      organization_id: user.organization_id,
      username: user.username,
      display_name: user.display_name,
      email: user.email,
      role_keys: roleKeys,
      permissions,
      is_super_admin: user.is_super_admin,
    };

    next();
  } catch (error) {
    next(error);
  }
}

function requirePermission(permissionKey) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }
    if (!hasPermission(req.user.permissions, permissionKey)) {
      return next(new AppError("Forbidden", 403));
    }
    return next();
  };
}

function requireAnyRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }
    if (!hasRole(req.user.role_keys, allowedRoles)) {
      return next(new AppError("Forbidden", 403));
    }
    return next();
  };
}

module.exports = {
  requireAuth,
  requirePermission,
  requireAnyRole,
};
