const { query } = require("../db/pool");

async function findUserByEmail(email) {
  const sql = `
    SELECT
      id AS user_id,
      organization_id,
      username,
      display_name,
      email,
      password_hash,
      is_active,
      is_super_admin,
      is_deleted
    FROM users
    WHERE LOWER(email) = LOWER($1)
    LIMIT 1;
  `;
  const result = await query(sql, [email]);
  return result.rows[0] || null;
}

async function findUserById(userId) {
  const sql = `
    SELECT
      id AS user_id,
      organization_id,
      username,
      display_name,
      email,
      password_hash,
      is_active,
      is_super_admin,
      is_deleted
    FROM users
    WHERE id = $1
    LIMIT 1;
  `;
  const result = await query(sql, [userId]);
  return result.rows[0] || null;
}

async function findUserWithRoles(userId) {
  const sql = `
    SELECT
      u.id AS user_id,
      u.organization_id,
      u.username,
      u.display_name,
      u.email,
      u.is_active,
      u.is_super_admin,
      u.is_deleted,
      COALESCE(array_agg(DISTINCT r.role_key) FILTER (WHERE r.role_key IS NOT NULL), ARRAY[]::text[]) AS role_keys
    FROM users u
    LEFT JOIN user_roles ur ON ur.user_id = u.id
    LEFT JOIN roles r ON r.role_id = ur.role_id
    WHERE u.id = $1
    GROUP BY u.id
    LIMIT 1;
  `;
  const result = await query(sql, [userId]);
  return result.rows[0] || null;
}

async function listRoles() {
  const sql = `
    SELECT role_id, role_key, role_label, description
    FROM roles
    ORDER BY role_label ASC;
  `;
  const result = await query(sql);
  return result.rows;
}

async function findRoleByKey(roleKey) {
  const sql = `
    SELECT role_id, role_key, role_label
    FROM roles
    WHERE role_key = $1
    LIMIT 1;
  `;
  const result = await query(sql, [roleKey]);
  return result.rows[0] || null;
}

async function createOrganization(organizationName, organizationSlug) {
  const sql = `
    INSERT INTO organizations (organization_name, organization_slug)
    VALUES ($1, $2)
    RETURNING id, organization_name, organization_slug, created_at;
  `;
  const result = await query(sql, [organizationName, organizationSlug]);
  return result.rows[0];
}

async function findOrganizationBySlug(slug) {
  const sql = `
    SELECT id, organization_name, organization_slug, created_at
    FROM organizations
    WHERE organization_slug = $1
    LIMIT 1;
  `;
  const result = await query(sql, [slug]);
  return result.rows[0] || null;
}

async function findOrganizationByName(organizationName) {
  const sql = `
    SELECT id, organization_name, organization_slug, created_at
    FROM organizations
    WHERE LOWER(organization_name) = LOWER($1)
    LIMIT 1;
  `;
  const result = await query(sql, [organizationName]);
  return result.rows[0] || null;
}

async function createUser(payload) {
  const sql = `
    INSERT INTO users (
      organization_id,
      username,
      display_name,
      email,
      password_hash,
      avatar_color,
      is_active,
      is_super_admin,
      invited_by_user_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING
      id AS user_id,
      organization_id,
      username,
      display_name,
      email,
      is_active,
      is_super_admin;
  `;
  const params = [
    payload.organizationId,
    payload.username,
    payload.displayName,
    payload.email,
    payload.passwordHash,
    payload.avatarColor || "#475569",
    payload.isActive ?? true,
    payload.isSuperAdmin ?? false,
    payload.invitedByUserId || null,
  ];
  const result = await query(sql, params);
  return result.rows[0];
}

async function updateUserPassword(payload) {
  const sql = `
    UPDATE users
    SET
      password_hash = $2,
      is_active = TRUE,
      deactivated_at = NULL,
      updated_at = NOW()
    WHERE id = $1
    RETURNING id AS user_id, email, is_active;
  `;
  const result = await query(sql, [payload.userId, payload.passwordHash]);
  return result.rows[0] || null;
}

async function touchLastLogin(userId) {
  const sql = `
    UPDATE users
    SET last_login_at = NOW()
    WHERE id = $1;
  `;
  await query(sql, [userId]);
}

async function assignUserRole(userId, roleId, assignedByUserId = null) {
  const sql = `
    INSERT INTO user_roles (user_id, role_id, assigned_by_user_id)
    VALUES ($1, $2, $3)
    ON CONFLICT (user_id, role_id) DO NOTHING;
  `;
  await query(sql, [userId, roleId, assignedByUserId]);
}

async function findTeamById(teamId, organizationId) {
  const sql = `
    SELECT team_id, organization_id, team_name, team_type
    FROM teams
    WHERE team_id = $1
      AND organization_id = $2
    LIMIT 1;
  `;
  const result = await query(sql, [teamId, organizationId]);
  return result.rows[0] || null;
}

async function addTeamMember(teamId, userId) {
  const sql = `
    INSERT INTO team_members (team_id, user_id)
    VALUES ($1, $2)
    ON CONFLICT (team_id, user_id) DO NOTHING;
  `;
  await query(sql, [teamId, userId]);
}

async function addProjectMember(projectId, userId, roleName) {
  const sql = `
    INSERT INTO project_members (project_id, user_id, role_name)
    VALUES ($1, $2, $3)
    ON CONFLICT (project_id, user_id) DO UPDATE
    SET role_name = EXCLUDED.role_name;
  `;
  await query(sql, [projectId, userId, roleName]);
}

async function createInvitation(payload) {
  const sql = `
    INSERT INTO invitations (
      organization_id,
      invited_user_id,
      invited_email,
      invited_name,
      role_id,
      team_id,
      project_id,
      invited_by_user_id,
      invite_token,
      expires_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING
      invitation_id,
      invited_email,
      invite_token,
      status,
      expires_at,
      created_at;
  `;
  const params = [
    payload.organizationId,
    payload.invitedUserId || null,
    payload.invitedEmail,
    payload.invitedName,
    payload.roleId,
    payload.teamId || null,
    payload.projectId || null,
    payload.invitedByUserId,
    payload.inviteToken,
    payload.expiresAt,
  ];
  const result = await query(sql, params);
  return result.rows[0];
}

async function findInvitationByToken(inviteToken) {
  const sql = `
    SELECT
      i.invitation_id,
      i.organization_id,
      i.invited_user_id,
      i.invited_email,
      i.invited_name,
      i.role_id,
      i.team_id,
      i.project_id,
      i.status,
      i.expires_at,
      r.role_key
    FROM invitations i
    JOIN roles r ON r.role_id = i.role_id
    WHERE i.invite_token = $1
    LIMIT 1;
  `;
  const result = await query(sql, [inviteToken]);
  return result.rows[0] || null;
}

async function markInvitationAccepted(invitationId) {
  const sql = `
    UPDATE invitations
    SET
      status = 'accepted',
      accepted_at = NOW()
    WHERE invitation_id = $1;
  `;
  await query(sql, [invitationId]);
}

async function createPasswordResetToken(userId, resetToken, expiresAt) {
  const sql = `
    INSERT INTO password_reset_tokens (user_id, reset_token, expires_at)
    VALUES ($1, $2, $3)
    RETURNING reset_id, reset_token, expires_at;
  `;
  const result = await query(sql, [userId, resetToken, expiresAt]);
  return result.rows[0];
}

async function findPasswordResetToken(resetToken) {
  const sql = `
    SELECT
      reset_id,
      user_id,
      reset_token,
      expires_at,
      used_at
    FROM password_reset_tokens
    WHERE reset_token = $1
    LIMIT 1;
  `;
  const result = await query(sql, [resetToken]);
  return result.rows[0] || null;
}

async function markPasswordResetUsed(resetId) {
  const sql = `
    UPDATE password_reset_tokens
    SET used_at = NOW()
    WHERE reset_id = $1;
  `;
  await query(sql, [resetId]);
}

async function createAuditLog(payload) {
  const sql = `
    INSERT INTO audit_logs (actor_user_id, action_type, entity_type, entity_id, metadata)
    VALUES ($1, $2, $3, $4, $5::jsonb)
    RETURNING log_id, created_at;
  `;
  const result = await query(sql, [
    payload.actorUserId || null,
    payload.actionType,
    payload.entityType,
    payload.entityId,
    JSON.stringify(payload.metadata || {}),
  ]);
  return result.rows[0];
}

module.exports = {
  findUserByEmail,
  findUserById,
  findUserWithRoles,
  listRoles,
  findRoleByKey,
  createOrganization,
  findOrganizationBySlug,
  findOrganizationByName,
  createUser,
  updateUserPassword,
  touchLastLogin,
  assignUserRole,
  findTeamById,
  addTeamMember,
  addProjectMember,
  createInvitation,
  findInvitationByToken,
  markInvitationAccepted,
  createPasswordResetToken,
  findPasswordResetToken,
  markPasswordResetUsed,
  createAuditLog,
};
