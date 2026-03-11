const { query } = require("../db/pool");

async function findAll() {
  const sql = `
    SELECT
      id,
      title,
      status,
      created_at AS "createdAt",
      updated_at AS "updatedAt"
    FROM tasks
    ORDER BY created_at DESC;
  `;
  const result = await query(sql);
  return result.rows;
}

async function create(title) {
  const sql = `
    INSERT INTO tasks (title, status)
    VALUES ($1, 'todo')
    RETURNING
      id,
      title,
      status,
      created_at AS "createdAt",
      updated_at AS "updatedAt";
  `;
  const result = await query(sql, [title]);
  return result.rows[0];
}

async function updateStatus(taskId, status) {
  const sql = `
    UPDATE tasks
    SET status = $2
    WHERE id = $1
    RETURNING
      id,
      title,
      status,
      created_at AS "createdAt",
      updated_at AS "updatedAt";
  `;
  const result = await query(sql, [taskId, status]);
  return result.rows[0] || null;
}

async function remove(taskId) {
  const sql = `DELETE FROM tasks WHERE id = $1`;
  const result = await query(sql, [taskId]);
  return result.rowCount > 0;
}

module.exports = {
  findAll,
  create,
  updateStatus,
  remove,
};
