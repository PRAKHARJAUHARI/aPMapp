const adminService = require("../services/adminService");
const authService = require("../services/authService");
const authRepository = require("../repositories/authRepository");

function parsePositiveInt(value, fieldName) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    const error = new Error(`${fieldName} must be a positive integer`);
    error.statusCode = 422;
    throw error;
  }
  return parsed;
}

async function getOverview(req, res, next) {
  try {
    const data = await adminService.getOverview(req.user);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function getProjects(req, res, next) {
  try {
    const data = await adminService.listProjects(req.user);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function postProject(req, res, next) {
  try {
    const data = await adminService.createProject(req.user, req.body);
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

async function postSection(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, "project_id");
    const data = await adminService.createProjectSection(req.user, projectId, req.body);
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

async function getProjectSections(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, "project_id");
    const data = await adminService.listProjectSections(req.user, projectId);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function getProjectComponents(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, "project_id");
    const data = await adminService.listProjectComponents(req.user, projectId);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function postMachine(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, "project_id");
    const data = await adminService.createMachine(req.user, projectId, req.body);
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

async function patchComponentTracking(req, res, next) {
  try {
    const componentId = parsePositiveInt(req.params.componentId, "component_id");
    const data = await adminService.updateComponentTracking(req.user, componentId, req.body);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function postComponent(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, "project_id");
    const data = await adminService.createComponent(req.user, projectId, req.body);
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

async function patchSection(req, res, next) {
  try {
    const sectionId = parsePositiveInt(req.params.sectionId, "section_id");
    const data = await adminService.updateSection(req.user, sectionId, req.body);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function patchComponent(req, res, next) {
  try {
    const componentId = parsePositiveInt(req.params.componentId, "component_id");
    const data = await adminService.updateComponentDetails(req.user, componentId, req.body);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}


async function getUsers(req, res, next) {
  try {
    const data = await adminService.listUsers(req.user);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function postInviteUser(req, res, next) {
  try {
    const data = await authService.inviteUser(req.user, req.body);
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

async function patchUserActive(req, res, next) {
  try {
    const userId = parsePositiveInt(req.params.userId, "user_id");
    const isActive = req.body?.is_active === true;
    const data = await adminService.deactivateUser(req.user, userId, isActive);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const userId = parsePositiveInt(req.params.userId, "user_id");
    const data = await adminService.removeUser(req.user, userId);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function getTeams(req, res, next) {
  try {
    const data = await adminService.listTeams(req.user);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function postTeam(req, res, next) {
  try {
    const data = await adminService.createTeam(req.user, req.body);
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

async function postAssignTeamToProject(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, "project_id");
    const teamId = parsePositiveInt(req.params.teamId, "team_id");
    await adminService.assignTeamToProject(req.user, projectId, teamId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function postAssignRole(req, res, next) {
  try {
    await adminService.assignRoleToUser(req.user, req.body);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function getRoles(req, res, next) {
  try {
    const data = await authRepository.listRoles();
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function getVendors(req, res, next) {
  try {
    const data = await adminService.listVendors(req.user);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function postVendor(req, res, next) {
  try {
    const data = await adminService.createVendor(req.user, req.body);
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

async function postAssignVendor(req, res, next) {
  try {
    const componentId = parsePositiveInt(req.params.componentId, "component_id");
    await adminService.assignVendor(req.user, componentId, req.body);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function getAuditLogs(req, res, next) {
  try {
    const data = await adminService.listAuditLogs(req.user);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getOverview,
  getProjects,
  postProject,
  getProjectSections,
  getProjectComponents,
  postSection,
  patchSection,
  patchComponent,
  postMachine,
  postComponent,
  patchComponentTracking,
  getUsers,
  postInviteUser,
  patchUserActive,
  deleteUser,
  getTeams,
  postTeam,
  postAssignTeamToProject,
  postAssignRole,
  getRoles,
  getVendors,
  postVendor,
  postAssignVendor,
  getAuditLogs,
};
