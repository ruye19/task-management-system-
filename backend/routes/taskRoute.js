const express = require("express");
const router = express.Router();
const auth = require("../middleware/AuthMiddleware");

const {
  createTask,
  getTasksByProject,
  getMyTasks,
  getTaskById,
  updateTask,
  assignTask,
  deleteTask,
} = require("../controller/taskController");

// All routes are protected
// Note: Order matters - specific routes before dynamic routes
router.post("/create", auth, createTask);
router.get("/my-tasks", auth, getMyTasks);
router.get("/project/:projectId", auth, getTasksByProject);
router.put("/update/:taskId", auth, updateTask);
router.put("/assign/:taskId", auth, assignTask);
router.get("/:taskId", auth, getTaskById);
router.delete("/:taskId", auth, deleteTask);

module.exports = router;

