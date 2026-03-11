const documentRepository = require("../repositories/documentRepository");
const adminRepository = require("../repositories/adminRepository");
const authRepository = require("../repositories/authRepository");
const { AppError } = require("../middleware/errorHandler");
const { canViewDocument, canUploadDocument } = require("../constants/rbac");

const allowedDocumentTypes = new Set(["po", "drawing", "quality", "general"]);

function assertPositiveInteger(value, fieldName) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new AppError(`${fieldName} must be a positive integer`, 422);
  }
}

async function assertProjectScope(actorUser, projectId) {
  const project = await adminRepository.findProjectById(projectId);
  if (!project) {
    throw new AppError("Project not found", 404);
  }
  if (!actorUser.is_super_admin && project.organization_id !== actorUser.organization_id) {
    throw new AppError("Project is outside your organization scope", 403);
  }
  return project;
}

async function listDocuments(actorUser, projectId) {
  assertPositiveInteger(projectId, "project_id");
  await assertProjectScope(actorUser, projectId);

  const documents = await documentRepository.listDocumentsByProject(projectId);
  return documents.filter((document) => canViewDocument(actorUser.role_keys, document.document_type));
}

async function getDocument(actorUser, documentId) {
  assertPositiveInteger(documentId, "document_id");
  const document = await documentRepository.findDocumentById(documentId);
  if (!document) {
    throw new AppError("Document not found", 404);
  }

  if (!actorUser.is_super_admin && document.organization_id !== actorUser.organization_id) {
    throw new AppError("Document is outside your organization scope", 403);
  }

  if (!canViewDocument(actorUser.role_keys, document.document_type)) {
    throw new AppError("You do not have permission to access this document", 403);
  }

  return document;
}

async function uploadDocument(actorUser, payload) {
  const projectId = Number(payload?.project_id);
  const componentId = payload?.component_id ? Number(payload.component_id) : null;
  const documentTitle = String(payload?.document_title || "").trim();
  const documentType = String(payload?.document_type || "").trim().toLowerCase();
  const fileUrl = String(payload?.file_url || "").trim();

  assertPositiveInteger(projectId, "project_id");
  if (componentId !== null) {
    assertPositiveInteger(componentId, "component_id");
  }
  if (!documentTitle || !documentType || !fileUrl) {
    throw new AppError("document_title, document_type and file_url are required", 422);
  }
  if (!allowedDocumentTypes.has(documentType)) {
    throw new AppError("Invalid document_type", 422);
  }

  await assertProjectScope(actorUser, projectId);

  if (!canUploadDocument(actorUser.role_keys, documentType)) {
    throw new AppError("You do not have permission to upload this document type", 403);
  }

  const document = await documentRepository.createDocument({
    projectId,
    componentId,
    uploadedByUserId: actorUser.user_id,
    documentTitle,
    documentType,
    fileUrl,
  });

  await authRepository.createAuditLog({
    actorUserId: actorUser.user_id,
    actionType: "document.upload",
    entityType: "document",
    entityId: String(document.document_id),
    metadata: { document_type: documentType, project_id: projectId },
  });

  return document;
}

module.exports = {
  listDocuments,
  getDocument,
  uploadDocument,
};
