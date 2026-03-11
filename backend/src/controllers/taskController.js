const taskService = require("../services/taskService");
const { AppError } = require("../middleware/errorHandler");

function parseTaskId(idParam) {
  const taskId = Number(idParam);
  if (!Number.isInteger(taskId) || taskId <= 0) {
    throw new AppError("Task id must be a positive integer", 422);
  }
  return taskId;
}

async function getTasks(req, res, next) {
  try {
    const tasks = await taskService.listTasks();
    res.json({ data: tasks });
  } catch (error) {
    next(error);
  }
}

async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask(req.body);
    res.status(201).json({ data: task });
  } catch (error) {
    next(error);
  }
}

async function updateTaskStatus(req, res, next) {
  try {
    const taskId = parseTaskId(req.params.id);
    const task = await taskService.updateTaskStatus(taskId, req.body);
    res.json({ data: task });
  } catch (error) {
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    const taskId = parseTaskId(req.params.id);
    await taskService.deleteTask(taskId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTasks,
  createTask,
  updateTaskStatus,
  deleteTask,
};
