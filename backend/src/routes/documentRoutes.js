const fs = require("fs");
const path = require("path");
const express = require("express");
const multer = require("multer");
const documentController = require("../controllers/documentController");
const { requireAuth } = require("../middleware/auth");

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
    const safeName = sanitizeFilename(file.originalname || "document");
    callback(null, `${timestamp}-${randomSuffix}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});

router.use(requireAuth);

router.get("/", documentController.listDocuments);
router.get("/:documentId", documentController.getDocument);
router.post("/", documentController.postDocument);
router.post("/upload-file", upload.single("file"), documentController.uploadDocumentFile);

module.exports = router;
