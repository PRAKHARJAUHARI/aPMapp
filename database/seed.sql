INSERT INTO tasks (title, status)
SELECT 'Plan sprint backlog', 'todo'
WHERE NOT EXISTS (
  SELECT 1 FROM tasks WHERE title = 'Plan sprint backlog'
);

INSERT INTO tasks (title, status)
SELECT 'Review open pull requests', 'in_progress'
WHERE NOT EXISTS (
  SELECT 1 FROM tasks WHERE title = 'Review open pull requests'
);

INSERT INTO users (username, display_name, avatar_color)
VALUES
  ('gm_vikram', 'Vikram (GM)', '#1d4ed8'),
  ('engineer_rahul', 'Rahul (Engineer)', '#ea580c'),
  ('vendor_sunil', 'Sunil (Vendor)', '#0f766e'),
  ('driver_ajay', 'Ajay (Driver)', '#7c3aed'),
  ('senior_meera', 'Meera (Senior Engineer)', '#0369a1'),
  ('inspector_ayesha', 'Ayesha (Inspector)', '#b45309')
ON CONFLICT (username) DO UPDATE
SET
  display_name = EXCLUDED.display_name,
  avatar_color = EXCLUDED.avatar_color;

INSERT INTO projects (name, project_code)
VALUES ('Steel Mill Expansion - Phase 2', 'STEELMILL_P2')
ON CONFLICT (project_code) DO UPDATE
SET name = EXCLUDED.name;

INSERT INTO project_members (project_id, user_id, role_name)
SELECT
  p.id,
  u.id,
  members.role_name
FROM projects p
JOIN (
  VALUES
    ('gm_vikram', 'general_manager'),
    ('engineer_rahul', 'engineer'),
    ('vendor_sunil', 'vendor'),
    ('driver_ajay', 'driver'),
    ('senior_meera', 'senior_engineer'),
    ('inspector_ayesha', 'inspector')
) AS members(username, role_name)
  ON TRUE
JOIN users u
  ON u.username = members.username
WHERE p.project_code = 'STEELMILL_P2'
ON CONFLICT (project_id, user_id) DO UPDATE
SET role_name = EXCLUDED.role_name;

INSERT INTO components (project_id, name, reference_key, status)
SELECT
  p.id,
  components.name,
  components.reference_key,
  components.status
FROM projects p
JOIN (
  VALUES
    ('Mill 1 Gearbox', 'Mill1_Gearbox', 'inspection'),
    ('Mill 1 Shaft', 'Mill1_Shaft', 'manufacturing'),
    ('Packing Conveyor', 'Packing_Conveyor', 'logistics')
) AS components(name, reference_key, status)
  ON TRUE
WHERE p.project_code = 'STEELMILL_P2'
ON CONFLICT (project_id, reference_key) DO UPDATE
SET
  name = EXCLUDED.name,
  status = EXCLUDED.status;

INSERT INTO timeline_messages (
  project_id,
  component_id,
  user_id,
  message_text,
  attachment_url,
  message_type,
  referenced_component_id
)
SELECT
  p.id,
  NULL,
  gm.id,
  '@engineer_rahul please update manufacturing status of @Mill1_Gearbox',
  NULL,
  'text',
  gearbox.id
FROM projects p
JOIN users gm ON gm.username = 'gm_vikram'
JOIN components gearbox
  ON gearbox.project_id = p.id
  AND gearbox.reference_key = 'Mill1_Gearbox'
WHERE p.project_code = 'STEELMILL_P2'
  AND NOT EXISTS (
    SELECT 1
    FROM timeline_messages tm
    WHERE tm.project_id = p.id
      AND tm.message_text = '@engineer_rahul please update manufacturing status of @Mill1_Gearbox'
      AND tm.message_type = 'text'
  );

INSERT INTO timeline_messages (
  project_id,
  component_id,
  user_id,
  message_text,
  attachment_url,
  message_type,
  referenced_component_id
)
SELECT
  p.id,
  gearbox.id,
  er.id,
  'Rough machining completed today. Uploading latest shop-floor photo.',
  '/uploads/demo-gearbox-photo.svg',
  'photo',
  gearbox.id
FROM projects p
JOIN users er ON er.username = 'engineer_rahul'
JOIN components gearbox
  ON gearbox.project_id = p.id
  AND gearbox.reference_key = 'Mill1_Gearbox'
WHERE p.project_code = 'STEELMILL_P2'
  AND NOT EXISTS (
    SELECT 1
    FROM timeline_messages tm
    WHERE tm.project_id = p.id
      AND tm.message_text = 'Rough machining completed today. Uploading latest shop-floor photo.'
      AND tm.message_type = 'photo'
  );

INSERT INTO timeline_messages (
  project_id,
  component_id,
  user_id,
  message_text,
  attachment_url,
  message_type,
  referenced_component_id
)
SELECT
  p.id,
  gearbox.id,
  sm.id,
  '@vendor_sunil has machining started on @Mill1_Gearbox?',
  NULL,
  'text',
  gearbox.id
FROM projects p
JOIN users sm ON sm.username = 'senior_meera'
JOIN components gearbox
  ON gearbox.project_id = p.id
  AND gearbox.reference_key = 'Mill1_Gearbox'
WHERE p.project_code = 'STEELMILL_P2'
  AND NOT EXISTS (
    SELECT 1
    FROM timeline_messages tm
    WHERE tm.project_id = p.id
      AND tm.message_text = '@vendor_sunil has machining started on @Mill1_Gearbox?'
      AND tm.message_type = 'text'
  );

INSERT INTO timeline_messages (
  project_id,
  component_id,
  user_id,
  message_text,
  attachment_url,
  message_type,
  referenced_component_id
)
SELECT
  p.id,
  gearbox.id,
  vs.id,
  'Yes, rough machining completed today.',
  NULL,
  'text',
  gearbox.id
FROM projects p
JOIN users vs ON vs.username = 'vendor_sunil'
JOIN components gearbox
  ON gearbox.project_id = p.id
  AND gearbox.reference_key = 'Mill1_Gearbox'
WHERE p.project_code = 'STEELMILL_P2'
  AND NOT EXISTS (
    SELECT 1
    FROM timeline_messages tm
    WHERE tm.project_id = p.id
      AND tm.message_text = 'Yes, rough machining completed today.'
      AND tm.message_type = 'text'
  );

INSERT INTO timeline_messages (
  project_id,
  component_id,
  user_id,
  message_text,
  attachment_url,
  message_type,
  referenced_component_id
)
SELECT
  p.id,
  gearbox.id,
  vs.id,
  'Sharing machining progress photo.',
  '/uploads/demo-machining-photo.svg',
  'photo',
  gearbox.id
FROM projects p
JOIN users vs ON vs.username = 'vendor_sunil'
JOIN components gearbox
  ON gearbox.project_id = p.id
  AND gearbox.reference_key = 'Mill1_Gearbox'
WHERE p.project_code = 'STEELMILL_P2'
  AND NOT EXISTS (
    SELECT 1
    FROM timeline_messages tm
    WHERE tm.project_id = p.id
      AND tm.message_text = 'Sharing machining progress photo.'
      AND tm.message_type = 'photo'
  );

INSERT INTO timeline_messages (
  project_id,
  component_id,
  user_id,
  message_text,
  attachment_url,
  message_type,
  referenced_component_id
)
SELECT
  p.id,
  gearbox.id,
  NULL,
  'Component Mill 1 Gearbox status changed from Manufacturing -> Inspection',
  NULL,
  'system_event',
  gearbox.id
FROM projects p
JOIN components gearbox
  ON gearbox.project_id = p.id
  AND gearbox.reference_key = 'Mill1_Gearbox'
WHERE p.project_code = 'STEELMILL_P2'
  AND NOT EXISTS (
    SELECT 1
    FROM timeline_messages tm
    WHERE tm.project_id = p.id
      AND tm.message_text = 'Component Mill 1 Gearbox status changed from Manufacturing -> Inspection'
      AND tm.message_type = 'system_event'
  );

INSERT INTO timeline_messages (
  project_id,
  component_id,
  user_id,
  message_text,
  attachment_url,
  message_type,
  referenced_component_id
)
SELECT
  p.id,
  gearbox.id,
  ia.id,
  '@engineer_rahul inspection checklist uploaded for @Mill1_Gearbox',
  '/uploads/inspection-report.txt',
  'file',
  gearbox.id
FROM projects p
JOIN users ia ON ia.username = 'inspector_ayesha'
JOIN components gearbox
  ON gearbox.project_id = p.id
  AND gearbox.reference_key = 'Mill1_Gearbox'
WHERE p.project_code = 'STEELMILL_P2'
  AND NOT EXISTS (
    SELECT 1
    FROM timeline_messages tm
    WHERE tm.project_id = p.id
      AND tm.message_text = '@engineer_rahul inspection checklist uploaded for @Mill1_Gearbox'
      AND tm.message_type = 'file'
  );

INSERT INTO timeline_messages (
  project_id,
  component_id,
  user_id,
  message_text,
  attachment_url,
  message_type,
  referenced_component_id
)
SELECT
  p.id,
  conveyor.id,
  da.id,
  '@gm_vikram dispatch vehicle allocated for @Packing_Conveyor.',
  NULL,
  'status_update',
  conveyor.id
FROM projects p
JOIN users da ON da.username = 'driver_ajay'
JOIN components conveyor
  ON conveyor.project_id = p.id
  AND conveyor.reference_key = 'Packing_Conveyor'
WHERE p.project_code = 'STEELMILL_P2'
  AND NOT EXISTS (
    SELECT 1
    FROM timeline_messages tm
    WHERE tm.project_id = p.id
      AND tm.message_text = '@gm_vikram dispatch vehicle allocated for @Packing_Conveyor.'
      AND tm.message_type = 'status_update'
  );

INSERT INTO message_tags (message_id, user_id)
SELECT tm.message_id, u.id
FROM timeline_messages tm
JOIN users u ON u.username = 'engineer_rahul'
WHERE tm.message_text = '@engineer_rahul please update manufacturing status of @Mill1_Gearbox'
ON CONFLICT (message_id, user_id) DO NOTHING;

INSERT INTO message_tags (message_id, user_id)
SELECT tm.message_id, u.id
FROM timeline_messages tm
JOIN users u ON u.username = 'vendor_sunil'
WHERE tm.message_text = '@vendor_sunil has machining started on @Mill1_Gearbox?'
ON CONFLICT (message_id, user_id) DO NOTHING;

INSERT INTO message_tags (message_id, user_id)
SELECT tm.message_id, u.id
FROM timeline_messages tm
JOIN users u ON u.username = 'engineer_rahul'
WHERE tm.message_text = '@engineer_rahul inspection checklist uploaded for @Mill1_Gearbox'
ON CONFLICT (message_id, user_id) DO NOTHING;

INSERT INTO message_tags (message_id, user_id)
SELECT tm.message_id, u.id
FROM timeline_messages tm
JOIN users u ON u.username = 'gm_vikram'
WHERE tm.message_text = '@gm_vikram dispatch vehicle allocated for @Packing_Conveyor.'
ON CONFLICT (message_id, user_id) DO NOTHING;

INSERT INTO notifications (user_id, message_id, notification_text)
SELECT
  mt.user_id,
  mt.message_id,
  CONCAT(COALESCE(sender.username, 'system'), ' tagged you: ', LEFT(tm.message_text, 140))
FROM message_tags mt
JOIN timeline_messages tm
  ON tm.message_id = mt.message_id
LEFT JOIN users sender
  ON sender.id = tm.user_id
WHERE NOT EXISTS (
  SELECT 1
  FROM notifications n
  WHERE n.user_id = mt.user_id
    AND n.message_id = mt.message_id
);

INSERT INTO organizations (organization_name, organization_slug)
VALUES ('Apex Process Manufacturing', 'apex-process-manufacturing')
ON CONFLICT (organization_slug) DO UPDATE
SET organization_name = EXCLUDED.organization_name;

INSERT INTO users (username, display_name, avatar_color, email, password_hash, is_active, is_super_admin, organization_id)
SELECT
  'super_admin',
  'Super Admin',
  '#0f172a',
  'superadmin@apm.local',
  'scrypt$c8f02af7a149a145f59d0db6fdf1be17$930248cd10f63a4ac17a6b2c7ff0baf2d7240f0158fe58fda6e1629ac2adcea597f472b86d72bd6b130931f08c496f25fec5a401948a0428bdb157a69c7d052f',
  TRUE,
  TRUE,
  o.id
FROM organizations o
WHERE o.organization_slug = 'apex-process-manufacturing'
ON CONFLICT (username) DO UPDATE
SET
  email = EXCLUDED.email,
  display_name = EXCLUDED.display_name,
  password_hash = EXCLUDED.password_hash,
  is_active = TRUE,
  is_super_admin = TRUE,
  organization_id = EXCLUDED.organization_id;

INSERT INTO users (username, display_name, avatar_color, email, password_hash, organization_id, is_active)
SELECT
  staff.username,
  staff.display_name,
  staff.avatar_color,
  staff.email,
  'scrypt$14d5e5310f2fe5a04ed2d5ddfca8b8aa$b3a155454d48ea819035d6b3fc9fcbf8858b36899f1a17feb640155b29887d6450a99a1931cd2cc1bcd1533517968457ff321a82975900868e86fef60013f35d',
  o.id,
  TRUE
FROM organizations o
JOIN (
  VALUES
    ('gm_vikram', 'Vikram (GM)', '#1d4ed8', 'vikram.gm@apm.local'),
    ('engineer_rahul', 'Rahul (Engineer)', '#ea580c', 'rahul.engineer@apm.local'),
    ('vendor_sunil', 'Sunil (Vendor)', '#0f766e', 'sunil.vendor@apm.local'),
    ('driver_ajay', 'Ajay (Driver)', '#7c3aed', 'ajay.driver@apm.local'),
    ('senior_meera', 'Meera (Senior Engineer)', '#0369a1', 'meera.senior@apm.local'),
    ('inspector_ayesha', 'Ayesha (Inspector)', '#b45309', 'ayesha.quality@apm.local'),
    ('md_arjun', 'Arjun (MD)', '#14532d', 'arjun.md@apm.local'),
    ('drawing_nisha', 'Nisha (Drawing Engineer)', '#3730a3', 'nisha.drawing@apm.local'),
    ('accounts_rohit', 'Rohit (Accounts)', '#9a3412', 'rohit.accounts@apm.local'),
    ('inventory_om', 'Om (Inventory Manager)', '#134e4a', 'om.inventory@apm.local'),
    ('quality_priya', 'Priya (Quality Manager)', '#7f1d1d', 'priya.quality@apm.local')
) AS staff(username, display_name, avatar_color, email)
  ON TRUE
WHERE o.organization_slug = 'apex-process-manufacturing'
ON CONFLICT (username) DO UPDATE
SET
  email = EXCLUDED.email,
  display_name = EXCLUDED.display_name,
  avatar_color = EXCLUDED.avatar_color,
  password_hash = EXCLUDED.password_hash,
  organization_id = EXCLUDED.organization_id,
  is_active = TRUE;

UPDATE users u
SET organization_id = o.id
FROM organizations o
WHERE o.organization_slug = 'apex-process-manufacturing'
  AND u.organization_id IS NULL;

INSERT INTO roles (role_key, role_label, description)
VALUES
  ('admin', 'Super Admin', 'Full system control'),
  ('managing_director', 'Managing Director (MD)', 'Can view all projects, reports and financial documents'),
  ('general_manager', 'General Manager (GM)', 'Can manage progress, assign vendors and monitor teams'),
  ('senior_engineer', 'Senior Engineer', 'Can manage machines/components and approve updates'),
  ('engineer', 'Engineer', 'Can upload progress updates, photos and comments'),
  ('driver', 'Driver', 'Can update logistics status and delivery photos'),
  ('drawing_engineer', 'Drawing Engineer', 'Can upload drawings and design revisions'),
  ('accounts', 'Accounts', 'Can upload purchase orders and manage vendor payments'),
  ('inventory_manager', 'Inventory Manager', 'Can track inventory and dispatch readiness'),
  ('quality_manager', 'Quality Manager', 'Can upload inspection reports and approve quality'),
  ('vendor', 'Vendor', 'External collaborator for manufacturing updates')
ON CONFLICT (role_key) DO UPDATE
SET
  role_label = EXCLUDED.role_label,
  description = EXCLUDED.description;

INSERT INTO user_roles (user_id, role_id, assigned_by_user_id)
SELECT
  u.id,
  r.role_id,
  admin_user.id
FROM users u
JOIN (
  VALUES
    ('super_admin', 'admin'),
    ('md_arjun', 'managing_director'),
    ('gm_vikram', 'general_manager'),
    ('senior_meera', 'senior_engineer'),
    ('engineer_rahul', 'engineer'),
    ('driver_ajay', 'driver'),
    ('drawing_nisha', 'drawing_engineer'),
    ('accounts_rohit', 'accounts'),
    ('inventory_om', 'inventory_manager'),
    ('quality_priya', 'quality_manager'),
    ('inspector_ayesha', 'quality_manager'),
    ('vendor_sunil', 'vendor')
) AS role_map(username, role_key)
  ON role_map.username = u.username
JOIN roles r
  ON r.role_key = role_map.role_key
JOIN users admin_user
  ON admin_user.username = 'super_admin'
ON CONFLICT (user_id, role_id) DO NOTHING;

INSERT INTO teams (organization_id, team_name, team_type, team_description)
SELECT
  o.id,
  teams.team_name,
  teams.team_type,
  teams.team_description
FROM organizations o
JOIN (
  VALUES
    ('Project Team', 'project', 'Execution team for project progress and delivery'),
    ('Drawing Engineering Team', 'drawing', 'Design and drawing revision ownership'),
    ('Accounts Team', 'accounts', 'Financial docs, purchase orders and payments'),
    ('Inventory Team', 'inventory', 'Inventory tracking and dispatch readiness'),
    ('Quality Team', 'quality', 'Quality and inspection workflows')
) AS teams(team_name, team_type, team_description)
  ON TRUE
WHERE o.organization_slug = 'apex-process-manufacturing'
ON CONFLICT (organization_id, team_name) DO UPDATE
SET
  team_type = EXCLUDED.team_type,
  team_description = EXCLUDED.team_description;

INSERT INTO team_members (team_id, user_id)
SELECT
  t.team_id,
  u.id
FROM teams t
JOIN users u
  ON (
    (t.team_name = 'Project Team' AND u.username IN ('gm_vikram', 'senior_meera', 'engineer_rahul', 'driver_ajay', 'vendor_sunil'))
    OR (t.team_name = 'Drawing Engineering Team' AND u.username IN ('drawing_nisha'))
    OR (t.team_name = 'Accounts Team' AND u.username IN ('accounts_rohit'))
    OR (t.team_name = 'Inventory Team' AND u.username IN ('inventory_om'))
    OR (t.team_name = 'Quality Team' AND u.username IN ('quality_priya', 'inspector_ayesha'))
  )
ON CONFLICT (team_id, user_id) DO NOTHING;

UPDATE projects p
SET
  organization_id = o.id,
  created_by_user_id = admin_user.id
FROM organizations o
JOIN users admin_user ON admin_user.username = 'super_admin'
WHERE o.organization_slug = 'apex-process-manufacturing'
  AND p.project_code = 'STEELMILL_P2';

INSERT INTO project_teams (project_id, team_id, assigned_by_user_id)
SELECT
  p.id,
  t.team_id,
  admin_user.id
FROM projects p
JOIN teams t ON t.organization_id = p.organization_id
JOIN users admin_user ON admin_user.username = 'super_admin'
WHERE p.project_code = 'STEELMILL_P2'
ON CONFLICT (project_id, team_id) DO NOTHING;

INSERT INTO project_sections (project_id, section_name, section_description, created_by_user_id)
SELECT
  p.id,
  section_data.section_name,
  section_data.section_description,
  admin_user.id
FROM projects p
JOIN users admin_user ON admin_user.username = 'super_admin'
JOIN (
  VALUES
    ('Milling Section', 'Core milling machinery and drivetrain'),
    ('Packaging Section', 'Packaging conveyors and dispatch line')
) AS section_data(section_name, section_description)
  ON TRUE
WHERE p.project_code = 'STEELMILL_P2'
ON CONFLICT (project_id, section_name) DO UPDATE
SET section_description = EXCLUDED.section_description;

INSERT INTO machines (project_id, section_id, machine_name, machine_code, machine_description, created_by_user_id)
SELECT
  p.id,
  s.section_id,
  machine_data.machine_name,
  machine_data.machine_code,
  machine_data.machine_description,
  admin_user.id
FROM projects p
JOIN users admin_user ON admin_user.username = 'super_admin'
JOIN project_sections s ON s.project_id = p.id
JOIN (
  VALUES
    ('Milling Section', 'Mill 1', 'MILL_1', 'Primary cane milling machine'),
    ('Packaging Section', 'Packing Line 1', 'PKG_LINE_1', 'Conveyor and final packing line')
) AS machine_data(section_name, machine_name, machine_code, machine_description)
  ON machine_data.section_name = s.section_name
WHERE p.project_code = 'STEELMILL_P2'
ON CONFLICT (project_id, machine_name) DO UPDATE
SET
  section_id = EXCLUDED.section_id,
  machine_code = EXCLUDED.machine_code,
  machine_description = EXCLUDED.machine_description;

UPDATE components c
SET
  section_id = s.section_id,
  machine_id = m.machine_id,
  created_by_user_id = admin_user.id
FROM projects p
JOIN project_sections s ON s.project_id = p.id
JOIN machines m ON m.project_id = p.id
JOIN users admin_user ON admin_user.username = 'super_admin'
WHERE c.project_id = p.id
  AND p.project_code = 'STEELMILL_P2'
  AND (
    (c.reference_key = 'Mill1_Gearbox' AND s.section_name = 'Milling Section' AND m.machine_name = 'Mill 1')
    OR (c.reference_key = 'Mill1_Shaft' AND s.section_name = 'Milling Section' AND m.machine_name = 'Mill 1')
    OR (c.reference_key = 'Packing_Conveyor' AND s.section_name = 'Packaging Section' AND m.machine_name = 'Packing Line 1')
  );

UPDATE components c
SET
  progress_percent = component_data.progress_percent,
  delivery_date = component_data.delivery_date::date
FROM projects p
JOIN (
  VALUES
    ('Mill1_Gearbox', 82, '2026-03-25'),
    ('Mill1_Shaft', 56, '2026-04-04'),
    ('Packing_Conveyor', 68, '2026-03-30')
) AS component_data(reference_key, progress_percent, delivery_date)
  ON TRUE
WHERE c.project_id = p.id
  AND component_data.reference_key = c.reference_key
  AND p.project_code = 'STEELMILL_P2';

INSERT INTO vendors (organization_id, vendor_name, contact_email, contact_phone, is_active)
SELECT
  o.id,
  'Sunil Precision Works',
  'contact@sunilprecision.local',
  '+91-9876543210',
  TRUE
FROM organizations o
WHERE o.organization_slug = 'apex-process-manufacturing'
ON CONFLICT (organization_id, vendor_name) DO UPDATE
SET
  contact_email = EXCLUDED.contact_email,
  contact_phone = EXCLUDED.contact_phone,
  is_active = TRUE;

INSERT INTO component_vendors (component_id, vendor_id, assigned_by_user_id)
SELECT
  c.id,
  v.vendor_id,
  gm.id
FROM components c
JOIN projects p ON p.id = c.project_id
JOIN vendors v ON v.organization_id = p.organization_id AND v.vendor_name = 'Sunil Precision Works'
JOIN users gm ON gm.username = 'gm_vikram'
WHERE p.project_code = 'STEELMILL_P2'
  AND c.reference_key = 'Mill1_Gearbox'
ON CONFLICT (component_id, vendor_id) DO NOTHING;

INSERT INTO documents (project_id, component_id, uploaded_by_user_id, document_title, document_type, file_url)
SELECT
  p.id,
  NULL,
  uploader.id,
  doc_data.document_title,
  doc_data.document_type,
  doc_data.file_url
FROM projects p
JOIN (
  VALUES
    ('accounts_rohit', 'Purchase Order - Gearbox Vendor', 'po', '/uploads/po-sample.txt'),
    ('drawing_nisha', 'Mill 1 Gearbox Revision Drawing A', 'drawing', '/uploads/drawing-revA.txt'),
    ('quality_priya', 'Gearbox Inspection Quality Report', 'quality', '/uploads/quality-report.txt')
) AS doc_data(username, document_title, document_type, file_url)
  ON TRUE
JOIN users uploader ON uploader.username = doc_data.username
WHERE p.project_code = 'STEELMILL_P2'
  AND NOT EXISTS (
    SELECT 1
    FROM documents d
    WHERE d.project_id = p.id
      AND d.document_title = doc_data.document_title
  );

INSERT INTO audit_logs (actor_user_id, action_type, entity_type, entity_id, metadata)
SELECT
  admin_user.id,
  'seed.bootstrap',
  'organization',
  o.id::text,
  jsonb_build_object('note', 'Initial RBAC and admin bootstrap seeded')
FROM organizations o
JOIN users admin_user ON admin_user.username = 'super_admin'
WHERE o.organization_slug = 'apex-process-manufacturing'
  AND NOT EXISTS (
    SELECT 1
    FROM audit_logs l
    WHERE l.action_type = 'seed.bootstrap'
      AND l.entity_type = 'organization'
      AND l.entity_id = o.id::text
  );
