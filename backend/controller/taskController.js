const db = require("../db/dbConfig");
const { StatusCodes } = require("http-status-codes");

// Helper function to create notification
const createNotification = async (userId, message) => {
  try {
    await db.query(
      `INSERT INTO notifications (user_id, message) VALUES ($1, $2)`,
      [userId, message]
    );
  } catch (error) {
    console.error("Error creating notification:", error);
  }
};

// CREATE TASK
exports.createTask = async (req, res) => {
  const { title, description, projectId, assignedTo, status, priority, deadline } = req.body;
  const userId = req.user.id;

  if (!title || !projectId) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      message: "Title and project ID are required",
    });
  }

  try {
    // Verify project exists
    const projectCheck = await db.query(
      "SELECT id, name FROM projects WHERE id = $1",
      [projectId]
    );

    if (projectCheck.rows.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Project not found",
      });
    }

    // If assignedTo is provided, verify user exists
    if (assignedTo) {
      const userCheck = await db.query(
        "SELECT id, name FROM users WHERE id = $1",
        [assignedTo]
      );

      if (userCheck.rows.length === 0) {
        return res.status(StatusCodes.NOT_FOUND).json({
          message: "Assigned user not found",
        });
      }
    }

    // Create task
    const result = await db.query(
      `INSERT INTO tasks (title, description, project_id, assigned_to, status, priority, deadline)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        title,
        description || null,
        projectId,
        assignedTo || null,
        status || "todo",
        priority || "normal",
        deadline || null,
      ]
    );

    const task = result.rows[0];

    // Create notification if task is assigned
    if (assignedTo) {
      const projectName = projectCheck.rows[0].name;
      await createNotification(
        assignedTo,
        `You have been assigned a new task: "${title}" in project "${projectName}"`
      );
    }

    res.status(StatusCodes.CREATED).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error creating task",
      error: error.message,
    });
  }
};

// GET TASKS BY PROJECT
exports.getTasksByProject = async (req, res) => {
  const { projectId } = req.params;

  try {
    const result = await db.query(
      `SELECT 
        t.*,
        u.name AS assignee_name,
        p.name AS project_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      LEFT JOIN projects p ON t.project_id = p.id
      WHERE t.project_id = $1
      ORDER BY t.created_at DESC`,
      [projectId]
    );

    res.status(StatusCodes.OK).json(result.rows);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error fetching tasks",
      error: error.message,
    });
  }
};

// GET TASKS ASSIGNED TO CURRENT USER
exports.getMyTasks = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await db.query(
      `SELECT 
        t.*,
        u.name AS assignee_name,
        p.name AS project_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      LEFT JOIN projects p ON t.project_id = p.id
      WHERE t.assigned_to = $1
      ORDER BY t.created_at DESC`,
      [userId]
    );

    res.status(StatusCodes.OK).json(result.rows);
  } catch (error) {
    console.error("Error fetching user tasks:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error fetching user tasks",
      error: error.message,
    });
  }
};

// GET SINGLE TASK BY ID
exports.getTaskById = async (req, res) => {
  const { taskId } = req.params;

  try {
    const result = await db.query(
      `SELECT 
        t.*,
        u.name AS assignee_name,
        p.name AS project_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      LEFT JOIN projects p ON t.project_id = p.id
      WHERE t.id = $1`,
      [taskId]
    );

    if (result.rows.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Task not found",
      });
    }

    res.status(StatusCodes.OK).json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching task:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error fetching task",
      error: error.message,
    });
  }
};

// UPDATE TASK
exports.updateTask = async (req, res) => {
  const { taskId } = req.params;
  const { title, description, status, priority, deadline } = req.body;
  const userId = req.user.id;

  try {
    // Check if task exists
    const taskCheck = await db.query(
      `SELECT t.*, p.created_by AS project_creator
       FROM tasks t
       JOIN projects p ON t.project_id = p.id
       WHERE t.id = $1`,
      [taskId]
    );

    if (taskCheck.rows.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Task not found",
      });
    }

    const task = taskCheck.rows[0];
    const isProjectCreator = task.project_creator === userId;
    const isAssignedUser = task.assigned_to === userId;
    const isAdmin = req.user.role === "admin";

    // Only project creator, assigned user, or admin can update
    if (!isProjectCreator && !isAssignedUser && !isAdmin) {
      return res.status(StatusCodes.FORBIDDEN).json({
        message: "Not authorized to update this task",
      });
    }

    // Build update query dynamically
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(title);
    }
    if (description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      values.push(description);
    }
    if (status !== undefined) {
      updates.push(`status = $${paramCount++}`);
      values.push(status);
    }
    if (priority !== undefined) {
      updates.push(`priority = $${paramCount++}`);
      values.push(priority);
    }
    if (deadline !== undefined) {
      updates.push(`deadline = $${paramCount++}`);
      values.push(deadline || null);
    }

    if (updates.length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        message: "No fields to update",
      });
    }

    values.push(taskId);
    const updateQuery = `UPDATE tasks SET ${updates.join(", ")} WHERE id = $${paramCount} RETURNING *`;

    const result = await db.query(updateQuery, values);
    const updatedTask = result.rows[0];

    // Create notification if status changed and task is assigned
    if (status && status !== task.status && updatedTask.assigned_to) {
      const statusMessages = {
        todo: "moved to Todo",
        doing: "moved to In Progress",
        done: "marked as Done",
      };
      const message = `Task "${updatedTask.title}" has been ${statusMessages[status] || "updated"}`;
      await createNotification(updatedTask.assigned_to, message);
    }

    res.status(StatusCodes.OK).json({
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error updating task",
      error: error.message,
    });
  }
};

// ASSIGN TASK
exports.assignTask = async (req, res) => {
  const { taskId } = req.params;
  const { assignedTo } = req.body;
  const userId = req.user.id;

  if (!assignedTo) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      message: "assignedTo is required",
    });
  }

  try {
    // Check if task exists
    const taskCheck = await db.query(
      `SELECT t.*, p.name AS project_name, p.created_by AS project_creator
       FROM tasks t
       JOIN projects p ON t.project_id = p.id
       WHERE t.id = $1`,
      [taskId]
    );

    if (taskCheck.rows.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Task not found",
      });
    }

    const task = taskCheck.rows[0];
    const isProjectCreator = task.project_creator === userId;
    const isAdmin = req.user.role === "admin";

    // Only project creator or admin can assign tasks
    if (!isProjectCreator && !isAdmin) {
      return res.status(StatusCodes.FORBIDDEN).json({
        message: "Not authorized to assign this task",
      });
    }

    // Verify assigned user exists
    const userCheck = await db.query(
      "SELECT id, name FROM users WHERE id = $1",
      [assignedTo]
    );

    if (userCheck.rows.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Assigned user not found",
      });
    }

    // Update task assignment
    const result = await db.query(
      `UPDATE tasks SET assigned_to = $1 WHERE id = $2 RETURNING *`,
      [assignedTo, taskId]
    );

    const updatedTask = result.rows[0];

    // Create notification for assigned user
    await createNotification(
      assignedTo,
      `You have been assigned a new task: "${updatedTask.title}" in project "${task.project_name}"`
    );

    res.status(StatusCodes.OK).json({
      message: "Task assigned successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Error assigning task:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error assigning task",
      error: error.message,
    });
  }
};

// DELETE TASK
exports.deleteTask = async (req, res) => {
  const { taskId } = req.params;
  const userId = req.user.id;

  try {
    // Check if task exists and get project info
    const taskCheck = await db.query(
      `SELECT t.*, p.created_by AS project_creator
       FROM tasks t
       JOIN projects p ON t.project_id = p.id
       WHERE t.id = $1`,
      [taskId]
    );

    if (taskCheck.rows.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Task not found",
      });
    }

    const task = taskCheck.rows[0];
    const isProjectCreator = task.project_creator === userId;
    const isAdmin = req.user.role === "admin";

    // Only project creator or admin can delete
    if (!isProjectCreator && !isAdmin) {
      return res.status(StatusCodes.FORBIDDEN).json({
        message: "Not authorized to delete this task",
      });
    }

    await db.query("DELETE FROM tasks WHERE id = $1", [taskId]);

    res.status(StatusCodes.OK).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error deleting task",
      error: error.message,
    });
  }
};

