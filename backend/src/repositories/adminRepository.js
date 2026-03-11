const { query } = require("../db/pool");

async function listOrganizationProjects(organizationId) {
  const sql = `
    SELECT
      id AS project_id,
      organization_id,
      name,
      project_code,
      project_description,
      created_at
    FROM projects
    WHERE organization_id = $1
    ORDER BY created_at DESC;
  `;
  const result = await query(sql, [organizationId]);
  return result.rows;
}

async function listAllProjects() {
  const sql = `
    SELECT
      p.id AS project_id,
      p.organization_id,
      p.name,
      p.project_code,
      p.project_description,
      p.created_at,
      o.organization_name
    FROM projects p
    LEFT JOIN organizations o ON o.id = p.organization_id
    ORDER BY p.created_at DESC;
  `;
  const result = await query(sql);
  return result.rows;
}

async function findProjectById(projectId) {
  const sql = `
    SELECT
      id AS project_id,
      organization_id,
      name,
      project_code,
      project_description,
      created_at
    FROM projects
    WHERE id = $1
    LIMIT 1;
  `;
  const result = await query(sql, [projectId]);
  return result.rows[0] || null;
}

async function createProject(payload) {
  const sql = `
    INSERT INTO projects (
      organization_id,
      name,
      project_code,
      project_description,
      created_by_user_id
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING
      id AS project_id,
      organization_id,
      name,
      project_code,
      project_description,
      created_at;
  `;
  const result = await query(sql, [
    payload.organizationId,
    payload.name,
    payload.projectCode,
    payload.projectDescription || null,
    payload.createdByUserId,
  ]);
  return result.rows[0];
}

async function createProjectSection(payload) {
  const sql = `
    INSERT INTO project_sections (
      project_id,
      section_name,
      section_description,
      created_by_user_id
    )
    VALUES ($1, $2, $3, $4)
    RETURNING
      section_id,
      project_id,
      section_name,
      section_description,
      created_at;
  `;
  const result = await query(sql, [
    payload.projectId,
    payload.sectionName,
    payload.sectionDescription || null,
    payload.createdByUserId,
  ]);
  return result.rows[0];
}

async function findSectionById(sectionId) {
  const sql = `
    SELECT section_id, project_id, section_name, section_description, created_at
    FROM project_sections WHERE section_id = $1 LIMIT 1;
  `;
  const result = await query(sql, [sectionId]);
  return result.rows[0] || null;
}

async function updateSection(payload) {
  const sql = `
    UPDATE project_sections
    SET
      section_name = COALESCE($2, section_name),
      section_description = COALESCE($3, section_description),
      updated_at = NOW()
    WHERE section_id = $1
    RETURNING section_id, project_id, section_name, section_description, updated_at;
  `;
  const result = await query(sql, [
    payload.sectionId,
    payload.sectionName || null,
    payload.sectionDescription !== undefined ? payload.sectionDescription : null,
  ]);
  return result.rows[0] || null;
}

async function updateComponent(payload) {
  const sql = `
    UPDATE components
    SET
      name = COALESCE($2, name),
      reference_key = COALESCE($3, reference_key),
      section_id = COALESCE($4, section_id),
      machine_id = COALESCE($5, machine_id),
      updated_at = NOW()
    WHERE id = $1
    RETURNING id AS component_id, project_id, section_id, machine_id, name, reference_key, status, updated_at;
  `;
  const result = await query(sql, [
    payload.componentId,
    payload.name || null,
    payload.referenceKey || null,
    payload.sectionId !== undefined ? payload.sectionId : null,
    payload.machineId !== undefined ? payload.machineId : null,
  ]);
  return result.rows[0] || null;
}

async function listProjectSections(projectId) {
  const sql = `
    SELECT
      s.section_id,
      s.project_id,
      s.section_name,
      s.section_description,
      s.created_at,
      COUNT(c.id)::int AS components_count
    FROM project_sections
    s
    LEFT JOIN components c ON c.section_id = s.section_id
    WHERE s.project_id = $1
    GROUP BY s.section_id
    ORDER BY s.section_name ASC;
  `;
  const result = await query(sql, [projectId]);
  return result.rows;
}

async function createMachine(payload) {
  const sql = `
    INSERT INTO machines (
      project_id,
      section_id,
      machine_name,
      machine_code,
      machine_description,
      created_by_user_id
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING
      machine_id,
      project_id,
      section_id,
      machine_name,
      machine_code,
      machine_description,
      created_at;
  `;
  const result = await query(sql, [
    payload.projectId,
    payload.sectionId || null,
    payload.machineName,
    payload.machineCode || null,
    payload.machineDescription || null,
    payload.createdByUserId,
  ]);
  return result.rows[0];
}

async function listProjectMachines(projectId) {
  const sql = `
    SELECT
      machine_id,
      project_id,
      section_id,
      machine_name,
      machine_code,
      machine_description,
      created_at,
      updated_at
    FROM machines
    WHERE project_id = $1
    ORDER BY machine_name ASC;
  `;
  const result = await query(sql, [projectId]);
  return result.rows;
}

async function createComponent(payload) {
  const sql = `
    INSERT INTO components (
      project_id,
      section_id,
      machine_id,
      name,
      reference_key,
      status,
      created_by_user_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING
      id AS component_id,
      project_id,
      section_id,
      machine_id,
      name,
      reference_key,
      status,
      created_at;
  `;
  const result = await query(sql, [
    payload.projectId,
    payload.sectionId || null,
    payload.machineId || null,
    payload.name,
    payload.referenceKey,
    payload.status || "planning",
    payload.createdByUserId,
  ]);
  return result.rows[0];
}

async function listProjectComponents(projectId) {
  const sql = `
    SELECT
      c.id AS component_id,
      c.project_id,
      c.section_id,
      s.section_name,
      c.machine_id,
      m.machine_name,
      c.name,
      c.reference_key,
      c.status,
      c.delivery_date,
      c.progress_percent,
      c.created_at,
      COALESCE(string_agg(DISTINCT v.vendor_name, ', ') FILTER (WHERE v.vendor_name IS NOT NULL), '') AS vendor_name
    FROM components c
    LEFT JOIN project_sections s ON s.section_id = c.section_id
    LEFT JOIN machines m ON m.machine_id = c.machine_id
    LEFT JOIN component_vendors cv ON cv.component_id = c.id
    LEFT JOIN vendors v ON v.vendor_id = cv.vendor_id
    WHERE c.project_id = $1
    GROUP BY c.id, s.section_id, m.machine_id
    ORDER BY c.name ASC;
  `;
  const result = await query(sql, [projectId]);
  return result.rows;
}

async function findComponentById(componentId) {
  const sql = `
    SELECT
      c.id AS component_id,
      c.project_id,
      c.section_id,
      s.section_name,
      c.machine_id,
      m.machine_name,
      c.name,
      c.reference_key,
      c.status,
      c.delivery_date,
      c.progress_percent
    FROM components c
    LEFT JOIN project_sections s ON s.section_id = c.section_id
    LEFT JOIN machines m ON m.machine_id = c.machine_id
    WHERE c.id = $1
    LIMIT 1;
  `;
  const result = await query(sql, [componentId]);
  return result.rows[0] || null;
}

async function updateComponentTracking(payload) {
  const sql = `
    UPDATE components
    SET
      status = COALESCE($2, status),
      delivery_date = COALESCE($3, delivery_date),
      progress_percent = COALESCE($4, progress_percent),
      updated_at = NOW()
    WHERE id = $1
    RETURNING
      id AS component_id,
      project_id,
      section_id,
      machine_id,
      name,
      reference_key,
      status,
      delivery_date,
      progress_percent,
      updated_at;
  `;
  const result = await query(sql, [
    payload.componentId,
    payload.status || null,
    payload.deliveryDate || null,
    payload.progressPercent ?? null,
  ]);
  return result.rows[0] || null;
}

async function createVendor(payload) {
  const sql = `
    INSERT INTO vendors (
      organization_id,
      vendor_name,
      contact_email,
      contact_phone,
      is_active
    )
    VALUES ($1, $2, $3, $4, TRUE)
    RETURNING
      vendor_id,
      organization_id,
      vendor_name,
      contact_email,
      contact_phone,
      is_active,
      created_at;
  `;
  const result = await query(sql, [
    payload.organizationId,
    payload.vendorName,
    payload.contactEmail || null,
    payload.contactPhone || null,
  ]);
  return result.rows[0];
}

async function listVendors(organizationId) {
  const sql = `
    SELECT
      vendor_id,
      organization_id,
      vendor_name,
      contact_email,
      contact_phone,
      is_active,
      created_at
    FROM vendors
    WHERE organization_id = $1
    ORDER BY vendor_name ASC;
  `;
  const result = await query(sql, [organizationId]);
  return result.rows;
}

async function findVendorById(vendorId, organizationId) {
  const sql = `
    SELECT
      vendor_id,
      organization_id,
      vendor_name,
      contact_email,
      contact_phone,
      is_active
    FROM vendors
    WHERE vendor_id = $1
      AND organization_id = $2
    LIMIT 1;
  `;
  const result = await query(sql, [vendorId, organizationId]);
  return result.rows[0] || null;
}

async function assignVendorToComponent(payload) {
  const sql = `
    INSERT INTO component_vendors (component_id, vendor_id, assigned_by_user_id)
    VALUES ($1, $2, $3)
    ON CONFLICT (component_id, vendor_id) DO NOTHING;
  `;
  await query(sql, [payload.componentId, payload.vendorId, payload.assignedByUserId]);
}

async function listOrganizationUsers(organizationId) {
  const sql = `
    SELECT
      u.id AS user_id,
      u.organization_id,
      u.username,
      u.display_name,
      u.email,
      u.is_active,
      u.is_deleted,
      u.is_super_admin,
      COALESCE(array_agg(DISTINCT r.role_key) FILTER (WHERE r.role_key IS NOT NULL), ARRAY[]::text[]) AS role_keys
    FROM users u
    LEFT JOIN user_roles ur ON ur.user_id = u.id
    LEFT JOIN roles r ON r.role_id = ur.role_id
    WHERE u.organization_id = $1
    GROUP BY u.id
    ORDER BY u.created_at DESC;
  `;
  const result = await query(sql, [organizationId]);
  return result.rows;
}

async function updateUserActiveState(userId, isActive) {
  const sql = `
    UPDATE users
    SET
      is_active = $2,
      deactivated_at = CASE WHEN $2 THEN NULL ELSE NOW() END
    WHERE id = $1
    RETURNING
      id AS user_id,
      email,
      is_active,
      deactivated_at;
  `;
  const result = await query(sql, [userId, isActive]);
  return result.rows[0] || null;
}

async function markUserDeleted(userId) {
  const sql = `
    UPDATE users
    SET
      is_deleted = TRUE,
      is_active = FALSE,
      deactivated_at = NOW()
    WHERE id = $1
    RETURNING id AS user_id, email, is_deleted;
  `;
  const result = await query(sql, [userId]);
  return result.rows[0] || null;
}

async function createTeam(payload) {
  const sql = `
    INSERT INTO teams (
      organization_id,
      team_name,
      team_type,
      team_description
    )
    VALUES ($1, $2, $3, $4)
    RETURNING
      team_id,
      organization_id,
      team_name,
      team_type,
      team_description,
      created_at;
  `;
  const result = await query(sql, [
    payload.organizationId,
    payload.teamName,
    payload.teamType,
    payload.teamDescription || null,
  ]);
  return result.rows[0];
}

async function listOrganizationTeams(organizationId) {
  const sql = `
    SELECT
      t.team_id,
      t.organization_id,
      t.team_name,
      t.team_type,
      t.team_description,
      t.created_at,
      COUNT(tm.user_id)::int AS member_count
    FROM teams t
    LEFT JOIN team_members tm ON tm.team_id = t.team_id
    WHERE t.organization_id = $1
    GROUP BY t.team_id
    ORDER BY t.team_name ASC;
  `;
  const result = await query(sql, [organizationId]);
  return result.rows;
}

async function assignTeamToProject(projectId, teamId, assignedByUserId) {
  const sql = `
    INSERT INTO project_teams (project_id, team_id, assigned_by_user_id)
    VALUES ($1, $2, $3)
    ON CONFLICT (project_id, team_id) DO NOTHING;
  `;
  await query(sql, [projectId, teamId, assignedByUserId]);
}

async function listAuditLogs(limit = 150, organizationId = null) {
  if (organizationId === null) {
    const sql = `
      SELECT
        l.log_id,
        l.actor_user_id,
        l.action_type,
        l.entity_type,
        l.entity_id,
        l.metadata,
        l.created_at,
        u.display_name AS actor_name,
        u.email AS actor_email
      FROM audit_logs l
      LEFT JOIN users u ON u.id = l.actor_user_id
      ORDER BY l.created_at DESC
      LIMIT $1;
    `;
    const result = await query(sql, [limit]);
    return result.rows;
  }

  const sql = `
    SELECT
      l.log_id,
      l.actor_user_id,
      l.action_type,
      l.entity_type,
      l.entity_id,
      l.metadata,
      l.created_at,
      u.display_name AS actor_name,
      u.email AS actor_email
    FROM audit_logs l
    LEFT JOIN users u ON u.id = l.actor_user_id
    WHERE u.organization_id = $2
    ORDER BY l.created_at DESC
    LIMIT $1;
  `;
  const result = await query(sql, [limit, organizationId]);
  return result.rows;
}

async function getOverviewCounts(organizationId) {
  const sql = `
    SELECT
      (SELECT COUNT(*)::int FROM projects p WHERE p.organization_id = $1) AS project_count,
      (SELECT COUNT(*)::int FROM components c JOIN projects p ON p.id = c.project_id WHERE p.organization_id = $1) AS component_count,
      (SELECT COUNT(*)::int FROM teams t WHERE t.organization_id = $1) AS team_count,
      (SELECT COUNT(*)::int FROM vendors v WHERE v.organization_id = $1) AS vendor_count,
      (SELECT COUNT(*)::int FROM users u WHERE u.organization_id = $1 AND u.is_deleted = FALSE) AS user_count;
  `;
  const result = await query(sql, [organizationId]);
  return result.rows[0];
}

module.exports = {
  listOrganizationProjects,
  listAllProjects,
  findProjectById,
  createProject,
  createProjectSection,
  findSectionById,
  updateSection,
  updateComponent,
  listProjectSections,
  createMachine,
  listProjectMachines,
  createComponent,
  listProjectComponents,
  findComponentById,
  updateComponentTracking,
  createVendor,
  listVendors,
  findVendorById,
  assignVendorToComponent,
  listOrganizationUsers,
  updateUserActiveState,
  markUserDeleted,
  createTeam,
  listOrganizationTeams,
  assignTeamToProject,
  listAuditLogs,
  getOverviewCounts,
};
