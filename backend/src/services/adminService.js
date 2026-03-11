const adminRepository = require("../repositories/adminRepository");
const authRepository = require("../repositories/authRepository");
const { AppError } = require("../middleware/errorHandler");

function assertPositiveInteger(value, fieldName) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new AppError(`${fieldName} must be a positive integer`, 422);
  }
}

function toProjectCode(name) {
  return String(name || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
}

async function writeAuditLog(actorUserId, actionType, entityType, entityId, metadata = {}) {
  await authRepository.createAuditLog({
    actorUserId,
    actionType,
    entityType,
    entityId: String(entityId),
    metadata,
  });
}

function isAdmin(actorUser) {
  return actorUser.role_keys.includes("admin") || actorUser.is_super_admin;
}

async function assertProjectInScope(actorUser, projectId) {
  const project = await adminRepository.findProjectById(projectId);
  if (!project) {
    throw new AppError("Project not found", 404);
  }
  if (!actorUser.is_super_admin && project.organization_id !== actorUser.organization_id) {
    throw new AppError("Project is outside your organization scope", 403);
  }
  return project;
}

async function getOverview(actorUser) {
  if (!actorUser.organization_id) {
    throw new AppError("Organization scope missing for user", 403);
  }

  const counts = await adminRepository.getOverviewCounts(actorUser.organization_id);
  return counts;
}

async function listProjects(actorUser) {
  if (actorUser.is_super_admin) {
    return adminRepository.listAllProjects();
  }
  return adminRepository.listOrganizationProjects(actorUser.organization_id);
}

async function createProject(actorUser, payload) {
  const projectName = String(payload?.name || "").trim();
  const projectDescription = String(payload?.project_description || "").trim();
  const projectCodeInput = String(payload?.project_code || "").trim();

  if (!projectName) {
    throw new AppError("name is required", 422);
  }

  const createdProject = await adminRepository.createProject({
    organizationId: actorUser.organization_id,
    name: projectName,
    projectCode: projectCodeInput || toProjectCode(projectName),
    projectDescription: projectDescription || null,
    createdByUserId: actorUser.user_id,
  });

  await writeAuditLog(actorUser.user_id, "admin.project.create", "project", createdProject.project_id, {
    project_code: createdProject.project_code,
  });

  return createdProject;
}

async function createProjectSection(actorUser, projectId, payload) {
  const sectionName = String(payload?.section_name || "").trim();
  const sectionDescription = String(payload?.section_description || "").trim();

  if (!sectionName) {
    throw new AppError("section_name is required", 422);
  }

  await assertProjectInScope(actorUser, projectId);
  const section = await adminRepository.createProjectSection({
    projectId,
    sectionName,
    sectionDescription,
    createdByUserId: actorUser.user_id,
  });

  await writeAuditLog(actorUser.user_id, "admin.section.create", "project_section", section.section_id, {
    project_id: projectId,
  });

  return section;
}

async function updateSection(actorUser, sectionId, payload) {
  assertPositiveInteger(sectionId, "section_id");

  const section = await adminRepository.findSectionById(sectionId);
  if (!section) {
    throw new AppError("Section not found", 404);
  }
  await assertProjectInScope(actorUser, section.project_id);

  const sectionName = payload?.section_name !== undefined ? String(payload.section_name).trim() : null;
  const sectionDescription = payload?.section_description !== undefined ? String(payload.section_description).trim() : null;

  if (sectionName !== null && !sectionName) {
    throw new AppError("section_name cannot be empty", 422);
  }

  const updated = await adminRepository.updateSection({
    sectionId,
    sectionName,
    sectionDescription,
  });
  if (!updated) {
    throw new AppError("Section not found", 404);
  }

  await writeAuditLog(actorUser.user_id, "admin.section.update", "project_section", sectionId, {
    project_id: section.project_id,
  });

  return updated;
}

async function updateComponentDetails(actorUser, componentId, payload) {
  assertPositiveInteger(componentId, "component_id");

  const component = await adminRepository.findComponentById(componentId);
  if (!component) {
    throw new AppError("Component not found", 404);
  }
  await assertProjectInScope(actorUser, component.project_id);

  const name = payload?.name !== undefined ? String(payload.name).trim() : null;
  const referenceKey = payload?.reference_key !== undefined ? String(payload.reference_key).trim() : null;
  const sectionId = payload?.section_id !== undefined ? (payload.section_id ? Number(payload.section_id) : null) : undefined;
  const machineId = payload?.machine_id !== undefined ? (payload.machine_id ? Number(payload.machine_id) : null) : undefined;

  if (name !== null && !name) {
    throw new AppError("name cannot be empty", 422);
  }

  const updated = await adminRepository.updateComponent({
    componentId,
    name,
    referenceKey,
    sectionId,
    machineId,
  });
  if (!updated) {
    throw new AppError("Component not found", 404);
  }

  await writeAuditLog(actorUser.user_id, "admin.component.update", "component", componentId, {
    project_id: component.project_id,
  });

  return updated;
}

async function listProjectSections(actorUser, projectId) {
  assertPositiveInteger(projectId, "project_id");
  await assertProjectInScope(actorUser, projectId);
  return adminRepository.listProjectSections(projectId);
}

async function listProjectComponents(actorUser, projectId) {
  assertPositiveInteger(projectId, "project_id");
  await assertProjectInScope(actorUser, projectId);
  return adminRepository.listProjectComponents(projectId);
}

async function createMachine(actorUser, projectId, payload) {
  const machineName = String(payload?.machine_name || "").trim();
  const machineCode = String(payload?.machine_code || "").trim();
  const machineDescription = String(payload?.machine_description || "").trim();
  const sectionId = payload?.section_id ? Number(payload.section_id) : null;

  if (!machineName) {
    throw new AppError("machine_name is required", 422);
  }

  if (sectionId !== null) {
    assertPositiveInteger(sectionId, "section_id");
  }

  await assertProjectInScope(actorUser, projectId);
  const machine = await adminRepository.createMachine({
    projectId,
    sectionId,
    machineName,
    machineCode,
    machineDescription,
    createdByUserId: actorUser.user_id,
  });

  await writeAuditLog(actorUser.user_id, "admin.machine.create", "machine", machine.machine_id, {
    project_id: projectId,
    section_id: sectionId,
  });

  return machine;
}

async function updateComponentTracking(actorUser, componentId, payload) {
  assertPositiveInteger(componentId, "component_id");

  const target = await adminRepository.findComponentById(componentId);
  if (!target) {
    throw new AppError("Component not found", 404);
  }
  await assertProjectInScope(actorUser, target.project_id);

  const progressPercentRaw = payload?.progress_percent;
  const progressPercent =
    progressPercentRaw === null || progressPercentRaw === undefined || progressPercentRaw === ""
      ? null
      : Number(progressPercentRaw);
  const statusRaw = String(payload?.status || "").trim().toLowerCase();
  const deliveryDateRaw = String(payload?.delivery_date || "").trim();

  if (progressPercent !== null) {
    if (!Number.isInteger(progressPercent) || progressPercent < 0 || progressPercent > 100) {
      throw new AppError("progress_percent must be an integer between 0 and 100", 422);
    }
  }

  const allowedStatuses = new Set([
    "planning",
    "manufacturing",
    "inspection",
    "logistics",
    "completed",
  ]);
  const nextStatus = statusRaw ? statusRaw : null;
  if (nextStatus !== null && !allowedStatuses.has(nextStatus)) {
    throw new AppError("Invalid component status", 422);
  }

  const deliveryDate = deliveryDateRaw || null;
  const updated = await adminRepository.updateComponentTracking({
    componentId,
    status: nextStatus,
    deliveryDate,
    progressPercent,
  });
  if (!updated) {
    throw new AppError("Component not found", 404);
  }

  await writeAuditLog(actorUser.user_id, "component.tracking.update", "component", componentId, {
    status: nextStatus,
    progress_percent: progressPercent,
    delivery_date: deliveryDate,
  });

  return updated;
}

async function createComponent(actorUser, projectId, payload) {
  const name = String(payload?.name || "").trim();
  const referenceKey = String(payload?.reference_key || "").trim();
  const status = String(payload?.status || "planning").trim().toLowerCase();
  const sectionId = payload?.section_id ? Number(payload.section_id) : null;
  const machineId = payload?.machine_id ? Number(payload.machine_id) : null;

  if (!name || !referenceKey) {
    throw new AppError("name and reference_key are required", 422);
  }

  if (sectionId !== null) {
    assertPositiveInteger(sectionId, "section_id");
  }
  if (machineId !== null) {
    assertPositiveInteger(machineId, "machine_id");
  }

  await assertProjectInScope(actorUser, projectId);
  const component = await adminRepository.createComponent({
    projectId,
    sectionId,
    machineId,
    name,
    referenceKey,
    status,
    createdByUserId: actorUser.user_id,
  });

  await writeAuditLog(actorUser.user_id, "admin.component.create", "component", component.component_id, {
    project_id: projectId,
  });

  return component;
}

async function listUsers(actorUser) {
  return adminRepository.listOrganizationUsers(actorUser.organization_id);
}

async function deactivateUser(actorUser, targetUserId, isActive = false) {
  assertPositiveInteger(targetUserId, "user_id");
  if (targetUserId === actorUser.user_id) {
    throw new AppError("You cannot deactivate your own account from this endpoint", 422);
  }

  const updated = await adminRepository.updateUserActiveState(targetUserId, Boolean(isActive));
  if (!updated) {
    throw new AppError("User not found", 404);
  }

  await writeAuditLog(actorUser.user_id, "admin.user.deactivate", "user", targetUserId, {
    is_active: Boolean(isActive),
  });

  return updated;
}

async function removeUser(actorUser, targetUserId) {
  assertPositiveInteger(targetUserId, "user_id");
  if (targetUserId === actorUser.user_id) {
    throw new AppError("You cannot remove your own account", 422);
  }

  const updated = await adminRepository.markUserDeleted(targetUserId);
  if (!updated) {
    throw new AppError("User not found", 404);
  }

  await writeAuditLog(actorUser.user_id, "admin.user.remove", "user", targetUserId, {});
  return updated;
}

async function createTeam(actorUser, payload) {
  const teamName = String(payload?.team_name || "").trim();
  const teamType = String(payload?.team_type || "").trim().toLowerCase();
  const teamDescription = String(payload?.team_description || "").trim();

  if (!teamName || !teamType) {
    throw new AppError("team_name and team_type are required", 422);
  }

  const team = await adminRepository.createTeam({
    organizationId: actorUser.organization_id,
    teamName,
    teamType,
    teamDescription,
  });

  await writeAuditLog(actorUser.user_id, "admin.team.create", "team", team.team_id, {
    team_type: team.team_type,
  });
  return team;
}

async function listTeams(actorUser) {
  return adminRepository.listOrganizationTeams(actorUser.organization_id);
}

async function assignTeamToProject(actorUser, projectId, teamId) {
  assertPositiveInteger(projectId, "project_id");
  assertPositiveInteger(teamId, "team_id");

  const project = await assertProjectInScope(actorUser, projectId);
  const team = await authRepository.findTeamById(teamId, project.organization_id);
  if (!team) {
    throw new AppError("Team not found", 404);
  }

  await adminRepository.assignTeamToProject(projectId, teamId, actorUser.user_id);
  await writeAuditLog(actorUser.user_id, "admin.team.assign_project", "project_team", `${projectId}:${teamId}`, {});
}

async function assignRoleToUser(actorUser, payload) {
  const userId = Number(payload?.user_id);
  const roleKey = String(payload?.role || "").trim().toLowerCase();

  assertPositiveInteger(userId, "user_id");
  if (!roleKey) {
    throw new AppError("role is required", 422);
  }

  const role = await authRepository.findRoleByKey(roleKey);
  if (!role) {
    throw new AppError("Invalid role", 422);
  }

  await authRepository.assignUserRole(userId, role.role_id, actorUser.user_id);
  await writeAuditLog(actorUser.user_id, "admin.user.assign_role", "user", userId, { role_key: roleKey });
}

async function createVendor(actorUser, payload) {
  const vendorName = String(payload?.vendor_name || "").trim();
  const contactEmail = String(payload?.contact_email || "").trim();
  const contactPhone = String(payload?.contact_phone || "").trim();

  if (!vendorName) {
    throw new AppError("vendor_name is required", 422);
  }

  const vendor = await adminRepository.createVendor({
    organizationId: actorUser.organization_id,
    vendorName,
    contactEmail,
    contactPhone,
  });

  await writeAuditLog(actorUser.user_id, "vendor.create", "vendor", vendor.vendor_id, {});
  return vendor;
}

async function listVendors(actorUser) {
  return adminRepository.listVendors(actorUser.organization_id);
}

async function assignVendor(actorUser, componentId, payload) {
  assertPositiveInteger(componentId, "component_id");
  const vendorId = Number(payload?.vendor_id);
  assertPositiveInteger(vendorId, "vendor_id");

  const component = await adminRepository.findComponentById(componentId);
  if (!component) {
    throw new AppError("Component not found", 404);
  }
  const project = await assertProjectInScope(actorUser, component.project_id);
  const vendor = await adminRepository.findVendorById(vendorId, project.organization_id);
  if (!vendor) {
    throw new AppError("Vendor not found", 404);
  }

  await adminRepository.assignVendorToComponent({
    componentId,
    vendorId,
    assignedByUserId: actorUser.user_id,
  });

  await writeAuditLog(actorUser.user_id, "vendor.assign_component", "component_vendor", `${componentId}:${vendorId}`, {});
}

async function listAuditLogs(actorUser) {
  if (actorUser.is_super_admin) {
    return adminRepository.listAuditLogs();
  }
  return adminRepository.listAuditLogs(150, actorUser.organization_id);
}

module.exports = {
  isAdmin,
  getOverview,
  listProjects,
  createProject,
  listProjectSections,
  listProjectComponents,
  createProjectSection,
  updateSection,
  updateComponentDetails,
  createMachine,
  createComponent,
  updateComponentTracking,
  listUsers,
  deactivateUser,
  removeUser,
  createTeam,
  listTeams,
  assignTeamToProject,
  assignRoleToUser,
  createVendor,
  listVendors,
  assignVendor,
  listAuditLogs,
};
