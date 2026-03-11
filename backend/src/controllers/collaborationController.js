const collaborationService = require("../services/collaborationService");
const { AppError } = require("../middleware/errorHandler");

function parsePositiveInteger(value, fieldName) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(`${fieldName} must be a positive integer`, 422);
  }
  return parsed;
}

async function getUsers(req, res, next) {
  try {
    const users = await collaborationService.listUsers(req.user);
    res.json({ data: users });
  } catch (error) {
    next(error);
  }
}

async function getProjects(req, res, next) {
  try {
    const projects = await collaborationService.listProjects(req.user);
    res.json({ data: projects });
  } catch (error) {
    next(error);
  }
}

async function getProjectComponents(req, res, next) {
  try {
    const projectId = parsePositiveInteger(req.params.projectId, "project_id");
    const components = await collaborationService.listProjectComponents(projectId, req.user);
    res.json({ data: components });
  } catch (error) {
    next(error);
  }
}

async function getProjectTimeline(req, res, next) {
  try {
    const projectId = parsePositiveInteger(req.params.projectId, "project_id");
    const entries = await collaborationService.listTimeline(projectId, null, req.user);
    res.json({ data: entries });
  } catch (error) {
    next(error);
  }
}

async function getComponentTimeline(req, res, next) {
  try {
    const projectId = parsePositiveInteger(req.params.projectId, "project_id");
    const componentId = parsePositiveInteger(req.params.componentId, "component_id");
    const entries = await collaborationService.listTimeline(projectId, componentId, req.user);
    res.json({ data: entries });
  } catch (error) {
    next(error);
  }
}

async function postTimelineMessage(req, res, next) {
  try {
    const projectId = parsePositiveInteger(req.params.projectId, "project_id");
    const entry = await collaborationService.createTimelineMessage(projectId, {
      ...req.body,
      user_id: req.user.user_id,
    }, req.user);
    res.status(201).json({ data: entry });
  } catch (error) {
    next(error);
  }
}

async function patchComponentStatus(req, res, next) {
  try {
    const projectId = parsePositiveInteger(req.params.projectId, "project_id");
    const componentId = parsePositiveInteger(req.params.componentId, "component_id");
    const eventEntry = await collaborationService.updateComponentStatus(projectId, componentId, {
      ...req.body,
      user_id: req.user.user_id,
    }, req.user);
    res.json({ data: eventEntry });
  } catch (error) {
    next(error);
  }
}

async function getNotifications(req, res, next) {
  try {
    const userId = parsePositiveInteger(req.params.userId, "user_id");
    const isAdmin = req.user.role_keys?.includes("admin") || req.user.is_super_admin;
    if (!isAdmin && userId !== req.user.user_id) {
      throw new AppError("Forbidden", 403);
    }
    const notifications = await collaborationService.listNotifications(userId);
    res.json({ data: notifications });
  } catch (error) {
    next(error);
  }
}

async function markNotificationsAsRead(req, res, next) {
  try {
    const userId = parsePositiveInteger(req.params.userId, "user_id");
    const isAdmin = req.user.role_keys?.includes("admin") || req.user.is_super_admin;
    if (!isAdmin && userId !== req.user.user_id) {
      throw new AppError("Forbidden", 403);
    }
    await collaborationService.markAllNotificationsRead(userId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function uploadAttachment(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError("file is required", 422);
    }

    const isPhoto = String(req.file.mimetype || "").startsWith("image/");
    res.status(201).json({
      data: {
        attachment_url: `/uploads/${req.file.filename}`,
        original_name: req.file.originalname,
        mime_type: req.file.mimetype,
        message_type_hint: isPhoto ? "photo" : "file",
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getUsers,
  getProjects,
  getProjectComponents,
  getProjectTimeline,
  getComponentTimeline,
  postTimelineMessage,
  patchComponentStatus,
  getNotifications,
  markNotificationsAsRead,
  uploadAttachment,
};
