const { query } = require("../db/pool");

const timelineProjection = `
  SELECT
    tm.message_id,
    tm.project_id,
    tm.component_id,
    tm.user_id,
    tm.message_text,
    tm.attachment_url,
    tm.message_type,
    tm.created_at,
    COALESCE(
      jsonb_agg(
        DISTINCT jsonb_build_object(
          'user_id', tu.id,
          'username', tu.username,
          'display_name', tu.display_name
        )
      ) FILTER (WHERE tu.id IS NOT NULL),
      '[]'::jsonb
    ) AS tagged_users,
    CASE
      WHEN rc.id IS NULL THEN NULL
      ELSE jsonb_build_object(
        'component_id', rc.id,
        'name', rc.name,
        'reference_key', rc.reference_key,
        'section_id', rc.section_id,
        'section_name', rc_section.section_name
      )
    END AS referenced_component,
    CASE
      WHEN author.id IS NULL THEN jsonb_build_object(
        'user_id', NULL,
        'username', 'system',
        'display_name', 'System',
        'avatar_color', '#475569'
      )
      ELSE jsonb_build_object(
        'user_id', author.id,
        'username', author.username,
        'display_name', author.display_name,
        'avatar_color', author.avatar_color
      )
    END AS author,
    CASE
      WHEN linked_component.id IS NULL THEN NULL
      ELSE jsonb_build_object(
        'component_id', linked_component.id,
        'name', linked_component.name,
        'reference_key', linked_component.reference_key,
        'status', linked_component.status,
        'section_id', linked_component.section_id,
        'section_name', linked_section.section_name
      )
    END AS component
  FROM timeline_messages tm
  LEFT JOIN users author ON author.id = tm.user_id
  LEFT JOIN components rc ON rc.id = tm.referenced_component_id
  LEFT JOIN project_sections rc_section ON rc_section.section_id = rc.section_id
  LEFT JOIN components linked_component ON linked_component.id = tm.component_id
  LEFT JOIN project_sections linked_section ON linked_section.section_id = linked_component.section_id
  LEFT JOIN message_tags mt ON mt.message_id = tm.message_id
  LEFT JOIN users tu ON tu.id = mt.user_id
`;

function timelineQuery(whereClause, orderClause = "ORDER BY tm.created_at ASC, tm.message_id ASC") {
  return `
    ${timelineProjection}
    ${whereClause}
    GROUP BY tm.message_id, author.id, rc.id, rc_section.section_id, linked_component.id, linked_section.section_id
    ${orderClause};
  `;
}

async function listUsers(organizationId = null) {
  if (organizationId === null) {
    const sql = `
      SELECT
        id AS user_id,
        organization_id,
        username,
        display_name,
        avatar_color,
        created_at
      FROM users
      WHERE is_deleted = FALSE
      ORDER BY username ASC;
    `;
    const result = await query(sql);
    return result.rows;
  }

  const sql = `
    SELECT
      id AS user_id,
      organization_id,
      username,
      display_name,
      avatar_color,
      created_at
    FROM users
    WHERE organization_id = $1
      AND is_deleted = FALSE
    ORDER BY username ASC;
  `;
  const result = await query(sql, [organizationId]);
  return result.rows;
}

async function findUserById(userId) {
  const sql = `
    SELECT
      id AS user_id,
      username,
      display_name,
      avatar_color,
      created_at
    FROM users
    WHERE id = $1;
  `;
  const result = await query(sql, [userId]);
  return result.rows[0] || null;
}

async function listProjects(organizationId = null) {
  if (organizationId === null) {
    const sql = `
      SELECT
        p.id AS project_id,
        p.organization_id,
        p.name,
        p.project_code,
        p.created_at,
        COUNT(c.id)::int AS components_count
      FROM projects p
      LEFT JOIN components c ON c.project_id = p.id
      GROUP BY p.id
      ORDER BY p.created_at ASC;
    `;
    const result = await query(sql);
    return result.rows;
  }

  const sql = `
    SELECT
      p.id AS project_id,
      p.organization_id,
      p.name,
      p.project_code,
      p.created_at,
      COUNT(c.id)::int AS components_count
    FROM projects p
    LEFT JOIN components c ON c.project_id = p.id
    WHERE p.organization_id = $1
    GROUP BY p.id
    ORDER BY p.created_at ASC;
  `;
  const result = await query(sql, [organizationId]);
  return result.rows;
}

async function findProjectById(projectId) {
  const sql = `
    SELECT
      id AS project_id,
      organization_id,
      name,
      project_code,
      created_at
    FROM projects
    WHERE id = $1;
  `;
  const result = await query(sql, [projectId]);
  return result.rows[0] || null;
}

async function listProjectMembers(projectId) {
  const sql = `
    SELECT
      u.id AS user_id,
      u.username,
      u.display_name,
      u.avatar_color,
      pm.role_name
    FROM project_members pm
    JOIN users u ON u.id = pm.user_id
    WHERE pm.project_id = $1
    ORDER BY u.username ASC;
  `;
  const result = await query(sql, [projectId]);
  return result.rows;
}

async function listProjectComponents(projectId) {
  const sql = `
    SELECT
      c.id AS component_id,
      c.project_id,
      c.section_id,
      s.section_name,
      c.machine_id,
      c.name,
      c.reference_key,
      c.status,
      c.delivery_date,
      c.progress_percent,
      c.created_at,
      c.updated_at,
      COALESCE(string_agg(DISTINCT v.vendor_name, ', ') FILTER (WHERE v.vendor_name IS NOT NULL), '') AS vendor_name
    FROM components c
    LEFT JOIN project_sections s ON s.section_id = c.section_id
    LEFT JOIN component_vendors cv ON cv.component_id = c.id
    LEFT JOIN vendors v ON v.vendor_id = cv.vendor_id
    WHERE c.project_id = $1
    GROUP BY c.id, s.section_id
    ORDER BY c.name ASC;
  `;
  const result = await query(sql, [projectId]);
  return result.rows;
}

async function listProjectSections(projectId) {
  const sql = `
    SELECT
      s.section_id,
      s.project_id,
      s.section_name,
      s.section_description,
      COUNT(c.id)::int AS components_count
    FROM project_sections s
    LEFT JOIN components c ON c.section_id = s.section_id
    WHERE s.project_id = $1
    GROUP BY s.section_id
    ORDER BY s.section_name ASC;
  `;
  const result = await query(sql, [projectId]);
  return result.rows;
}

async function findComponentById(projectId, componentId) {
  const sql = `
    SELECT
      id AS component_id,
      project_id,
      name,
      reference_key,
      status,
      created_at,
      updated_at
    FROM components
    WHERE project_id = $1
      AND id = $2;
  `;
  const result = await query(sql, [projectId, componentId]);
  return result.rows[0] || null;
}

async function listProjectTimeline(projectId) {
  const sql = timelineQuery("WHERE tm.project_id = $1");
  const result = await query(sql, [projectId]);
  return result.rows;
}

async function listComponentTimeline(projectId, componentId) {
  const sql = timelineQuery(
    "WHERE tm.project_id = $1 AND (tm.component_id = $2 OR tm.referenced_component_id = $2)"
  );
  const result = await query(sql, [projectId, componentId]);
  return result.rows;
}

async function findTimelineMessageById(messageId) {
  const sql = timelineQuery("WHERE tm.message_id = $1", "");
  const result = await query(sql, [messageId]);
  return result.rows[0] || null;
}

async function createTimelineMessage(payload) {
  const sql = `
    INSERT INTO timeline_messages (
      project_id,
      component_id,
      user_id,
      message_text,
      attachment_url,
      message_type,
      referenced_component_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING message_id;
  `;
  const params = [
    payload.projectId,
    payload.componentId,
    payload.userId,
    payload.messageText,
    payload.attachmentUrl,
    payload.messageType,
    payload.referencedComponentId,
  ];
  const result = await query(sql, params);
  return result.rows[0];
}

async function addMessageTags(messageId, taggedUserIds) {
  if (!taggedUserIds.length) {
    return;
  }

  const sql = `
    INSERT INTO message_tags (message_id, user_id)
    SELECT $1, ids.user_id
    FROM UNNEST($2::bigint[]) AS ids(user_id)
    ON CONFLICT (message_id, user_id) DO NOTHING;
  `;
  await query(sql, [messageId, taggedUserIds]);
}

async function createTagNotifications(payload) {
  if (!payload.taggedUserIds.length) {
    return;
  }

  const sql = `
    INSERT INTO notifications (user_id, message_id, notification_text)
    SELECT
      ids.user_id,
      $1,
      CONCAT($3, ' tagged you: ', LEFT($4, 140))
    FROM UNNEST($2::bigint[]) AS ids(user_id)
    WHERE NOT EXISTS (
      SELECT 1
      FROM notifications n
      WHERE n.user_id = ids.user_id
        AND n.message_id = $1
    );
  `;
  await query(sql, [
    payload.messageId,
    payload.taggedUserIds,
    payload.senderUsername || "system",
    payload.messageText || "",
  ]);
}

async function updateComponentStatus(projectId, componentId, nextStatus) {
  const sql = `
    WITH current_component AS (
      SELECT
        id,
        project_id,
        name,
        reference_key,
        status AS previous_status
      FROM components
      WHERE project_id = $1
        AND id = $2
    ),
    updated_component AS (
      UPDATE components c
      SET status = $3
      FROM current_component cc
      WHERE c.id = cc.id
      RETURNING
        c.id AS component_id,
        c.project_id,
        c.name,
        c.reference_key,
        cc.previous_status,
        c.status AS next_status
    )
    SELECT *
    FROM updated_component;
  `;
  const result = await query(sql, [projectId, componentId, nextStatus]);
  return result.rows[0] || null;
}

async function listUserNotifications(userId, limit = 50) {
  const sql = `
    SELECT
      n.notification_id,
      n.user_id,
      n.message_id,
      n.notification_text,
      n.is_read,
      n.created_at,
      tm.project_id,
      tm.component_id,
      tm.message_text,
      tm.message_type
    FROM notifications n
    LEFT JOIN timeline_messages tm ON tm.message_id = n.message_id
    WHERE n.user_id = $1
    ORDER BY n.created_at DESC
    LIMIT $2;
  `;
  const result = await query(sql, [userId, limit]);
  return result.rows;
}

async function markAllNotificationsRead(userId) {
  const sql = `
    UPDATE notifications
    SET is_read = TRUE
    WHERE user_id = $1
      AND is_read = FALSE;
  `;
  await query(sql, [userId]);
}

module.exports = {
  listUsers,
  findUserById,
  listProjects,
  findProjectById,
  listProjectMembers,
  listProjectComponents,
  listProjectSections,
  findComponentById,
  listProjectTimeline,
  listComponentTimeline,
  findTimelineMessageById,
  createTimelineMessage,
  addMessageTags,
  createTagNotifications,
  updateComponentStatus,
  listUserNotifications,
  markAllNotificationsRead,
};
