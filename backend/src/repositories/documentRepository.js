const { query } = require("../db/pool");

async function createDocument(payload) {
  const sql = `
    INSERT INTO documents (
      project_id,
      component_id,
      uploaded_by_user_id,
      document_title,
      document_type,
      file_url
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING
      document_id,
      project_id,
      component_id,
      uploaded_by_user_id,
      document_title,
      document_type,
      file_url,
      created_at;
  `;
  const result = await query(sql, [
    payload.projectId,
    payload.componentId || null,
    payload.uploadedByUserId,
    payload.documentTitle,
    payload.documentType,
    payload.fileUrl,
  ]);
  return result.rows[0];
}

async function listDocumentsByProject(projectId) {
  const sql = `
    SELECT
      d.document_id,
      d.project_id,
      d.component_id,
      d.uploaded_by_user_id,
      d.document_title,
      d.document_type,
      d.file_url,
      d.created_at,
      u.display_name AS uploaded_by_name
    FROM documents d
    JOIN users u ON u.id = d.uploaded_by_user_id
    WHERE d.project_id = $1
    ORDER BY d.created_at DESC;
  `;
  const result = await query(sql, [projectId]);
  return result.rows;
}

async function findDocumentById(documentId) {
  const sql = `
    SELECT
      d.document_id,
      d.project_id,
      d.component_id,
      d.uploaded_by_user_id,
      d.document_title,
      d.document_type,
      d.file_url,
      d.created_at,
      p.organization_id,
      u.display_name AS uploaded_by_name
    FROM documents d
    JOIN projects p ON p.id = d.project_id
    JOIN users u ON u.id = d.uploaded_by_user_id
    WHERE d.document_id = $1
    LIMIT 1;
  `;
  const result = await query(sql, [documentId]);
  return result.rows[0] || null;
}

module.exports = {
  createDocument,
  listDocumentsByProject,
  findDocumentById,
};
