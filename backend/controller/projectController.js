const db = require("../db/dbConfig")

// CREATE PROJECT
exports.createProject = async (req, res) => {
  const { name, description } = req.body;
  const userId = req.user.id;
  
  if (!name)
    return res.status(400).json({ message: "Project name is required" });

  try {
    const result = await db.query(
      `INSERT INTO projects (name, description, created_by)
       VALUES ($1, $2, $3) RETURNING *`,
      [name, description, userId]
    );

    res.json({
      message: "Project created successfully",
      project: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ message: "Error creating project", error: err.message });
  }
};

// GET ALL PROJECTS
exports.getProjects = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT p.*, u.name AS creator_name
      FROM projects p
      JOIN users u ON p.created_by = u.id
      ORDER BY p.created_at DESC
    `);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching projects" });
  }
};

// GET ONE PROJECT
exports.getProjectById = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query(
      `SELECT p.*, u.name AS creator_name FROM projects p
       JOIN users u ON p.created_by = u.id
       WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ message: "Project not found" });

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Error fetching project" });
  }
};

// UPDATE PROJECT (admin or creator only)
exports.updateProject = async (req, res) => {
  const { name, description } = req.body;
  const { id } = req.params;
  const userId = req.user.id;
  const role = req.user.role;

  try {
    // Check ownership
    const projectCheck = await db.query(
      "SELECT created_by FROM projects WHERE id = $1",
      [id]
    );

    if (projectCheck.rows.length === 0)
      return res.status(404).json({ message: "Project not found" });

    const creatorId = projectCheck.rows[0].created_by;

    if (userId !== creatorId && role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const result = await db.query(
      `UPDATE projects SET name=$1, description=$2
       WHERE id=$3 RETURNING *`,
      [name, description, id]
    );

    res.json({ message: "Project updated", project: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: "Error updating project", error: err.message });
  }
};

// DELETE PROJECT
exports.deleteProject = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const role = req.user.role;

  try {
    const projectCheck = await db.query(
      "SELECT created_by FROM projects WHERE id = $1",
      [id]
    );

    if (projectCheck.rows.length === 0)
      return res.status(404).json({ message: "Project not found" });

    const creatorId = projectCheck.rows[0].created_by;

    if (userId !== creatorId && role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    await db.query("DELETE FROM projects WHERE id=$1", [id]);

    res.json({ message: "Project deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting project" });
  }
};
