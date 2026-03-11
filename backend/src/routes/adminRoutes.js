const express = require("express");
const adminController = require("../controllers/adminController");
const { requireAuth, requirePermission, requireAnyRole } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/overview", requirePermission("projects:view"), adminController.getOverview);
router.get("/projects", requirePermission("projects:view"), adminController.getProjects);
router.post("/projects", requireAnyRole(["admin"]), adminController.postProject);
router.get(
  "/projects/:projectId/sections",
  requirePermission("projects:view"),
  adminController.getProjectSections
);
router.get(
  "/projects/:projectId/components",
  requirePermission("projects:view"),
  adminController.getProjectComponents
);
router.post("/projects/:projectId/sections", requireAnyRole(["admin"]), adminController.postSection);
router.patch("/sections/:sectionId", requireAnyRole(["admin"]), adminController.patchSection);
router.post("/projects/:projectId/machines", requireAnyRole(["admin"]), adminController.postMachine);
router.post("/projects/:projectId/components", requireAnyRole(["admin"]), adminController.postComponent);
router.patch("/components/:componentId/details", requireAnyRole(["admin"]), adminController.patchComponent);
router.patch(
  "/components/:componentId/tracking",
  requireAnyRole(["admin", "general_manager", "senior_engineer", "quality_manager", "engineer", "driver"]),
  adminController.patchComponentTracking
);

router.get("/users", requireAnyRole(["admin"]), adminController.getUsers);
router.post("/users/invite", requireAnyRole(["admin"]), adminController.postInviteUser);
router.patch("/users/:userId/active", requireAnyRole(["admin"]), adminController.patchUserActive);
router.delete("/users/:userId", requireAnyRole(["admin"]), adminController.deleteUser);
router.post("/users/assign-role", requireAnyRole(["admin"]), adminController.postAssignRole);
router.get("/roles", requireAnyRole(["admin"]), adminController.getRoles);

router.get("/teams", requirePermission("projects:view"), adminController.getTeams);
router.post("/teams", requireAnyRole(["admin"]), adminController.postTeam);
router.post(
  "/projects/:projectId/teams/:teamId",
  requireAnyRole(["admin"]),
  adminController.postAssignTeamToProject
);

router.get("/vendors", requirePermission("projects:view"), adminController.getVendors);
router.post("/vendors", requirePermission("vendors:assign"), adminController.postVendor);
router.post(
  "/components/:componentId/assign-vendor",
  requirePermission("vendors:assign"),
  adminController.postAssignVendor
);

router.get("/audit-logs", requireAnyRole(["admin"]), adminController.getAuditLogs);

module.exports = router;
