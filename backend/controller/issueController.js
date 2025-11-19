const db = require("../db/dbConfig");
const { StatusCodes } = require("http-status-codes");

// CREATE ISSUE
exports.createIssue = async (req, res) => {
  const { projectId, title, description } = req.body;
  const userId = req.user.id;

  if (!projectId || !title) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      message: "Project ID and title are required",
    });
  }

  try {
    // Verify project exists
    const projectCheck = await db.query(
      "SELECT id, name, created_by FROM projects WHERE id = $1",
      [projectId]
    );

    if (projectCheck.rows.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Project not found",
      });
    }

    const project = projectCheck.rows[0];

    // Create issue
    const result = await db.query(
      `INSERT INTO issues (project_id, title, description, created_by, status)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [projectId, title, description || null, userId, "open"]
    );

    const issue = result.rows[0];

    // Create notification for project creator (if not the same as issue creator)
    if (project.created_by !== userId) {
      const { rows: creator } = await db.query(
        "SELECT id FROM users WHERE id = $1",
        [project.created_by]
      );
      if (creator.length > 0) {
        await db.query(
          `INSERT INTO notifications (user_id, message) VALUES ($1, $2)`,
          [
            project.created_by,
            `A new issue "${title}" has been reported in project "${project.name}"`,
          ]
        );
      }
    }

    res.status(StatusCodes.CREATED).json({
      message: "Issue created successfully",
      issue,
    });
  } catch (error) {
    console.error("Error creating issue:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error creating issue",
      error: error.message,
    });
  }
};

// GET ISSUES BY PROJECT
exports.getIssuesByProject = async (req, res) => {
  const { projectId } = req.params;

  try {
    const result = await db.query(
      `SELECT 
        i.*,
        u.name AS creator_name,
        p.name AS project_name
      FROM issues i
      JOIN users u ON i.created_by = u.id
      JOIN projects p ON i.project_id = p.id
      WHERE i.project_id = $1
      ORDER BY i.created_at DESC`,
      [projectId]
    );

    res.status(StatusCodes.OK).json(result.rows);
  } catch (error) {
    console.error("Error fetching issues:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error fetching issues",
      error: error.message,
    });
  }
};

// GET ALL ISSUES (for issues page)
exports.getAllIssues = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        i.*,
        u.name AS creator_name,
        p.name AS project_name
      FROM issues i
      JOIN users u ON i.created_by = u.id
      JOIN projects p ON i.project_id = p.id
      ORDER BY i.created_at DESC`
    );

    res.status(StatusCodes.OK).json(result.rows);
  } catch (error) {
    console.error("Error fetching issues:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error fetching issues",
      error: error.message,
    });
  }
};

// UPDATE ISSUE
exports.updateIssue = async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;
  const userId = req.user.id;

  try {
    // Check if issue exists
    const issueCheck = await db.query(
      `SELECT i.*, p.created_by AS project_creator, p.name AS project_name
       FROM issues i
       JOIN projects p ON i.project_id = p.id
       WHERE i.id = $1`,
      [id]
    );

    if (issueCheck.rows.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Issue not found",
      });
    }

    const issue = issueCheck.rows[0];
    const isProjectCreator = issue.project_creator === userId;
    const isIssueCreator = issue.created_by === userId;
    const isAdmin = req.user.role === "admin";

    // Only project creator, issue creator, or admin can update
    if (!isProjectCreator && !isIssueCreator && !isAdmin) {
      return res.status(StatusCodes.FORBIDDEN).json({
        message: "Not authorized to update this issue",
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
      // Validate status
      const validStatuses = ["open", "in-progress", "closed"];
      if (!validStatuses.includes(status)) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          message: "Invalid status. Must be: open, in-progress, or closed",
        });
      }
      updates.push(`status = $${paramCount++}`);
      values.push(status);
    }

    if (updates.length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        message: "No fields to update",
      });
    }

    values.push(id);
    const updateQuery = `UPDATE issues SET ${updates.join(", ")} WHERE id = $${paramCount} RETURNING *`;

    const result = await db.query(updateQuery, values);
    const updatedIssue = result.rows[0];

    // Create notification for issue creator if status changed
    if (status && status !== issue.status && issue.created_by !== userId) {
      const statusMessages = {
        "in-progress": "is now in progress",
        closed: "has been closed",
      };
      const message = `Issue "${updatedIssue.title}" in project "${issue.project_name}" ${statusMessages[status] || "has been updated"}`;
      await db.query(
        `INSERT INTO notifications (user_id, message) VALUES ($1, $2)`,
        [issue.created_by, message]
      );
    }

    res.status(StatusCodes.OK).json({
      message: "Issue updated successfully",
      issue: updatedIssue,
    });
  } catch (error) {
    console.error("Error updating issue:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error updating issue",
      error: error.message,
    });
  }
};

