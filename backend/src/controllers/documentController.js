const documentService = require("../services/documentService");
const { AppError } = require("../middleware/errorHandler");

function parsePositiveInt(value, fieldName) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(`${fieldName} must be a positive integer`, 422);
  }
  return parsed;
}

async function listDocuments(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.query.project_id, "project_id");
    const data = await documentService.listDocuments(req.user, projectId);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function getDocument(req, res, next) {
  try {
    const documentId = parsePositiveInt(req.params.documentId, "document_id");
    const data = await documentService.getDocument(req.user, documentId);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function postDocument(req, res, next) {
  try {
    const data = await documentService.uploadDocument(req.user, req.body);
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

async function uploadDocumentFile(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError("file is required", 422);
    }

    res.status(201).json({
      data: {
        file_url: `/uploads/${req.file.filename}`,
        original_name: req.file.originalname,
        mime_type: req.file.mimetype,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listDocuments,
  getDocument,
  postDocument,
  uploadDocumentFile,
};
