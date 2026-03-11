const { AppError } = require("../middleware/errorHandler");
const taskRepository = require("../repositories/taskRepository");

const allowedStatuses = new Set(["todo", "in_progress", "done"]);

async function listTasks() {
  return taskRepository.findAll();
}

async function createTask(payload) {
  const title = String(payload?.title || "").trim();

  if (!title) {
    throw new AppError("title is required", 422);
  }

  return taskRepository.create(title);
}

async function updateTaskStatus(taskId, payload) {
  const status = String(payload?.status || "").trim();

  if (!allowedStatuses.has(status)) {
    throw new AppError("status must be one of: todo, in_progress, done", 422);
  }

  const updatedTask = await taskRepository.updateStatus(taskId, status);
  if (!updatedTask) {
    throw new AppError("Task not found", 404);
  }

  return updatedTask;
}

async function deleteTask(taskId) {
  const deleted = await taskRepository.remove(taskId);
  if (!deleted) {
    throw new AppError("Task not found", 404);
  }
}

module.exports = {
  listTasks,
  createTask,
  updateTaskStatus,
  deleteTask,
};
