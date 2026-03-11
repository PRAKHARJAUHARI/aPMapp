const fs = require("fs");
const path = require("path");
const express = require("express");
const multer = require("multer");
const collaborationController = require("../controllers/collaborationController");
const { requireAuth, requirePermission } = require("../middleware/auth");

const router = express.Router();
const uploadsDirectory = path.join(__dirname, "../../../uploads");

if (!fs.existsSync(uploadsDirectory)) {
  fs.mkdirSync(uploadsDirectory, { recursive: true });
}

function sanitizeFilename(filename) {
  return filename.replace(/[^a-zA-Z0-9._-]/g, "_");
}

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadsDirectory);
  },
  filename: (req, file, callback) => {
    const timestamp = Date.now();
    const randomSuffix = Math.round(Math.random() * 1e9);
    const safeName = sanitizeFilename(file.originalname || "file");
    callback(null, `${timestamp}-${randomSuffix}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024,
  },
});

router.use(requireAuth);

router.get("/users", requirePermission("projects:view"), collaborationController.getUsers);
router.get("/projects", requirePermission("projects:view"), collaborationController.getProjects);
router.get(
  "/projects/:projectId/components",
  requirePermission("projects:view"),
  collaborationController.getProjectComponents
);
router.get(
  "/projects/:projectId/timeline",
  requirePermission("projects:view"),
  collaborationController.getProjectTimeline
);
router.get(
  "/projects/:projectId/components/:componentId/timeline",
  requirePermission("projects:view"),
  collaborationController.getComponentTimeline
);
router.post("/projects/:projectId/timeline", requirePermission("timeline:post"), collaborationController.postTimelineMessage);
router.patch(
  "/projects/:projectId/components/:componentId/status",
  requirePermission("component_status:update"),
  collaborationController.patchComponentStatus
);
router.get("/users/:userId/notifications", collaborationController.getNotifications);
router.patch("/users/:userId/notifications/read-all", collaborationController.markNotificationsAsRead);
router.post("/uploads", requirePermission("timeline:post"), upload.single("file"), collaborationController.uploadAttachment);

module.exports = router;
