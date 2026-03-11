const crypto = require("crypto");
const authRepository = require("../repositories/authRepository");
const adminRepository = require("../repositories/adminRepository");
const { AppError } = require("../middleware/errorHandler");
const { hashPassword, verifyPassword } = require("../utils/passwordUtils");
const { signAccessToken } = require("../utils/tokenUtils");
const { getPermissionsForRoles } = require("../constants/rbac");
const env = require("../config/env");

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function createSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function generateUsername(name, email) {
  const nameSlug = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  const emailPrefix = normalizeEmail(email).split("@")[0] || "user";
  const base = nameSlug || emailPrefix || "user";
  return `${base}_${Math.floor(1000 + Math.random() * 9000)}`;
}

function validatePassword(password) {
  if (String(password || "").length < 8) {
    throw new AppError("Password must be at least 8 characters", 422);
  }
}

function buildAuthTokenPayload(user) {
  return {
    user_id: user.user_id,
    organization_id: user.organization_id,
    email: user.email,
  };
}

function buildAuthResponse(userWithRoles) {
  const roleKeys = userWithRoles.role_keys || [];
  const permissions = getPermissionsForRoles(roleKeys);
  const token = signAccessToken(buildAuthTokenPayload(userWithRoles));

  return {
    token,
    user: {
      user_id: userWithRoles.user_id,
      organization_id: userWithRoles.organization_id,
      username: userWithRoles.username,
      display_name: userWithRoles.display_name,
      email: userWithRoles.email,
      role_keys: roleKeys,
      permissions,
      is_super_admin: userWithRoles.is_super_admin,
    },
  };
}

async function createUniqueOrganizationSlug(baseSlug) {
  const normalizedBase = baseSlug || "organization";
  let slug = normalizedBase;
  let suffix = 1;

  while (true) {
    const existing = await authRepository.findOrganizationBySlug(slug);
    if (!existing) {
      return slug;
    }
    suffix += 1;
    slug = `${normalizedBase}-${suffix}`;
  }
}

async function signupOrganization(payload) {
  const name = String(payload?.name || "").trim();
  const organizationName = String(payload?.organization_name || "").trim();
  const email = normalizeEmail(payload?.email);
  const password = String(payload?.password || "");

  if (!name || !organizationName || !email || !password) {
    throw new AppError("name, organization_name, email and password are required", 422);
  }

  validatePassword(password);

  const existingUser = await authRepository.findUserByEmail(email);
  if (existingUser) {
    throw new AppError("Email is already registered", 409);
  }

  const existingOrganization = await authRepository.findOrganizationByName(organizationName);
  if (existingOrganization) {
    throw new AppError("Organization name is already registered", 409);
  }

  const baseSlug = createSlug(organizationName);
  const organizationSlug = await createUniqueOrganizationSlug(baseSlug);
  let organization = null;
  try {
    organization = await authRepository.createOrganization(organizationName, organizationSlug);
  } catch (error) {
    if (error?.code === "23505") {
      if (error?.constraint === "organizations_organization_name_key") {
        throw new AppError("Organization name is already registered", 409);
      }
      if (error?.constraint === "organizations_organization_slug_key") {
        throw new AppError("Organization slug is already in use. Try a different organization name.", 409);
      }
    }
    throw error;
  }
  const adminRole = await authRepository.findRoleByKey("admin");
  if (!adminRole) {
    throw new AppError("Admin role is missing in database seed", 500);
  }

  const user = await authRepository.createUser({
    organizationId: organization.id,
    username: generateUsername(name, email),
    displayName: name,
    email,
    passwordHash: hashPassword(password),
    avatarColor: "#0f172a",
    isActive: true,
    isSuperAdmin: true,
  });

  await authRepository.assignUserRole(user.user_id, adminRole.role_id, user.user_id);
  await authRepository.createAuditLog({
    actorUserId: user.user_id,
    actionType: "auth.signup",
    entityType: "organization",
    entityId: String(organization.id),
    metadata: { organization_name: organization.organization_name },
  });

  const userWithRoles = await authRepository.findUserWithRoles(user.user_id);
  return buildAuthResponse(userWithRoles);
}

async function login(payload) {
  const email = normalizeEmail(payload?.email);
  const password = String(payload?.password || "");

  if (!email || !password) {
    throw new AppError("email and password are required", 422);
  }

  const user = await authRepository.findUserByEmail(email);
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  if (user.is_deleted || !user.is_active) {
    throw new AppError("User account is inactive", 403);
  }

  const validPassword = verifyPassword(password, user.password_hash);
  if (!validPassword) {
    throw new AppError("Invalid email or password", 401);
  }

  await authRepository.touchLastLogin(user.user_id);
  const userWithRoles = await authRepository.findUserWithRoles(user.user_id);
  return buildAuthResponse(userWithRoles);
}

async function getCurrentUser(userId) {
  const user = await authRepository.findUserWithRoles(userId);
  if (!user || user.is_deleted || !user.is_active) {
    throw new AppError("Unauthorized", 401);
  }

  const roleKeys = user.role_keys || [];
  return {
    user_id: user.user_id,
    organization_id: user.organization_id,
    username: user.username,
    display_name: user.display_name,
    email: user.email,
    is_super_admin: user.is_super_admin,
    role_keys: roleKeys,
    permissions: getPermissionsForRoles(roleKeys),
  };
}

async function inviteUser(actorUser, payload) {
  const invitedName = String(payload?.name || "").trim();
  const invitedEmail = normalizeEmail(payload?.email);
  const roleKey = String(payload?.role || "").trim().toLowerCase();
  const teamId = payload?.team ? Number(payload.team) : null;
  const projectId = payload?.project_assignment ? Number(payload.project_assignment) : null;

  if (!invitedName || !invitedEmail || !roleKey) {
    throw new AppError("name, email and role are required", 422);
  }

  const role = await authRepository.findRoleByKey(roleKey);
  if (!role) {
    throw new AppError("Invalid role", 422);
  }

  if (teamId !== null && (!Number.isInteger(teamId) || teamId <= 0)) {
    throw new AppError("team must be a valid team id", 422);
  }
  if (projectId !== null && (!Number.isInteger(projectId) || projectId <= 0)) {
    throw new AppError("project_assignment must be a valid project id", 422);
  }

  const existingUser = await authRepository.findUserByEmail(invitedEmail);
  let invitedUser = existingUser;

  if (existingUser && existingUser.organization_id !== actorUser.organization_id) {
    throw new AppError("User already belongs to another organization", 409);
  }

  if (!invitedUser) {
    invitedUser = await authRepository.createUser({
      organizationId: actorUser.organization_id,
      username: generateUsername(invitedName, invitedEmail),
      displayName: invitedName,
      email: invitedEmail,
      passwordHash: null,
      isActive: false,
      isSuperAdmin: false,
      invitedByUserId: actorUser.user_id,
      avatarColor: "#1d4ed8",
    });
  }

  await authRepository.assignUserRole(invitedUser.user_id, role.role_id, actorUser.user_id);

  if (teamId !== null) {
    const team = await authRepository.findTeamById(teamId, actorUser.organization_id);
    if (!team) {
      throw new AppError("Team not found", 404);
    }
    await authRepository.addTeamMember(teamId, invitedUser.user_id);
  }

  if (projectId !== null) {
    const project = await adminRepository.findProjectById(projectId);
    if (!project || project.organization_id !== actorUser.organization_id) {
      throw new AppError("Project not found", 404);
    }
    await authRepository.addProjectMember(projectId, invitedUser.user_id, roleKey);
  }

  const inviteToken = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);
  const invitation = await authRepository.createInvitation({
    organizationId: actorUser.organization_id,
    invitedUserId: invitedUser.user_id,
    invitedEmail,
    invitedName,
    roleId: role.role_id,
    teamId,
    projectId,
    invitedByUserId: actorUser.user_id,
    inviteToken,
    expiresAt,
  });

  const inviteLink = `${env.appBaseUrl}/signup?invite=${inviteToken}`;
  console.log(`[INVITE EMAIL SIMULATED] Send invite to ${invitedEmail}: ${inviteLink}`);

  await authRepository.createAuditLog({
    actorUserId: actorUser.user_id,
    actionType: "admin.user.invite",
    entityType: "user",
    entityId: String(invitedUser.user_id),
    metadata: {
      invited_email: invitedEmail,
      role_key: roleKey,
      team_id: teamId,
      project_id: projectId,
    },
  });

  return {
    invitation_id: invitation.invitation_id,
    invited_email: invitedEmail,
    invite_link: inviteLink,
    expires_at: invitation.expires_at,
  };
}

async function acceptInvitation(payload) {
  const inviteToken = String(payload?.invite_token || "").trim();
  const password = String(payload?.password || "");

  if (!inviteToken || !password) {
    throw new AppError("invite_token and password are required", 422);
  }

  validatePassword(password);

  const invitation = await authRepository.findInvitationByToken(inviteToken);
  if (!invitation) {
    throw new AppError("Invalid invitation token", 404);
  }

  if (invitation.status !== "pending") {
    throw new AppError("Invitation is no longer active", 409);
  }

  if (new Date(invitation.expires_at).valueOf() < Date.now()) {
    throw new AppError("Invitation token has expired", 410);
  }

  if (!invitation.invited_user_id) {
    throw new AppError("Invited user account not found", 404);
  }

  await authRepository.updateUserPassword({
    userId: invitation.invited_user_id,
    passwordHash: hashPassword(password),
  });
  await authRepository.markInvitationAccepted(invitation.invitation_id);

  await authRepository.createAuditLog({
    actorUserId: invitation.invited_user_id,
    actionType: "auth.invitation.accepted",
    entityType: "invitation",
    entityId: String(invitation.invitation_id),
    metadata: { invited_email: invitation.invited_email },
  });

  const userWithRoles = await authRepository.findUserWithRoles(invitation.invited_user_id);
  return buildAuthResponse(userWithRoles);
}

async function forgotPassword(payload) {
  const email = normalizeEmail(payload?.email);
  if (!email) {
    throw new AppError("email is required", 422);
  }

  const user = await authRepository.findUserByEmail(email);
  if (!user || user.is_deleted) {
    return {
      message:
        "If your email exists in the system, a reset link has been generated. Check server logs in this demo.",
    };
  }

  const resetToken = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await authRepository.createPasswordResetToken(user.user_id, resetToken, expiresAt);

  const resetLink = `${env.appBaseUrl}/forgot-password?token=${resetToken}`;
  console.log(`[PASSWORD RESET EMAIL SIMULATED] Send reset link to ${email}: ${resetLink}`);

  await authRepository.createAuditLog({
    actorUserId: user.user_id,
    actionType: "auth.password.reset.requested",
    entityType: "user",
    entityId: String(user.user_id),
    metadata: { email },
  });

  return {
    message:
      "If your email exists in the system, a reset link has been generated. Check server logs in this demo.",
    reset_link: resetLink,
  };
}

async function resetPassword(payload) {
  const resetToken = String(payload?.reset_token || "").trim();
  const password = String(payload?.password || "");

  if (!resetToken || !password) {
    throw new AppError("reset_token and password are required", 422);
  }

  validatePassword(password);

  const tokenRow = await authRepository.findPasswordResetToken(resetToken);
  if (!tokenRow) {
    throw new AppError("Invalid reset token", 404);
  }

  if (tokenRow.used_at) {
    throw new AppError("Reset token already used", 409);
  }

  if (new Date(tokenRow.expires_at).valueOf() < Date.now()) {
    throw new AppError("Reset token has expired", 410);
  }

  await authRepository.updateUserPassword({
    userId: tokenRow.user_id,
    passwordHash: hashPassword(password),
  });
  await authRepository.markPasswordResetUsed(tokenRow.reset_id);

  await authRepository.createAuditLog({
    actorUserId: tokenRow.user_id,
    actionType: "auth.password.reset.completed",
    entityType: "user",
    entityId: String(tokenRow.user_id),
    metadata: {},
  });

  const userWithRoles = await authRepository.findUserWithRoles(tokenRow.user_id);
  return buildAuthResponse(userWithRoles);
}

module.exports = {
  signupOrganization,
  login,
  getCurrentUser,
  inviteUser,
  acceptInvitation,
  forgotPassword,
  resetPassword,
};
