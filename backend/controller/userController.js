const DBConnection = require("../db/dbConfig");
const bcrypt = require("bcrypt");
const { StatusCodes } = require("http-status-codes");
const jwt = require("jsonwebtoken");

// ========== Register (Updated for PostgreSQL schema) ==========
const register = async (req, res) => {
  const {
    name,
    email,
    password,
    role = 'member',
  } = req.body;

  if (
    !name ||
    !email ||
    !password
  ) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      msg: "All fields are required",
    });
  }

  if (password.length < 8) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      msg: "Password must be at least 8 characters",
    });
  }

  try {
    // Check if user exists
    const { rows: user } = await DBConnection.query(
      "SELECT name, id FROM users WHERE email = $1 OR name = $2",
      [email, name]
    );

    if (user.length > 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        msg: "User already exists",
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user with role
    // Note: If your table has both 'name' and 'username', we'll use name for both
    // If your table only has 'name', remove 'username' from the INSERT
    await DBConnection.query(
      "INSERT INTO users (name, username, email, password, role) VALUES ($1, $2, $3, $4, $5)",
      [name, name, email, hashedPassword, role]
    );

    return res.status(StatusCodes.CREATED).json({
      msg: "User created successfully",
      role,
    });
  } catch (error) {
    console.error("Registration error:", error);
    console.error("Error stack:", error.stack);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      msg: "Registration failed",
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
};

// ========== Login (Updated for PostgreSQL schema) ==========
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      msg: "Email and password are required",
    });
  }

  try {
    // Get user with role information
    const { rows: user } = await DBConnection.query(
      `SELECT id, name, email, password, role 
       FROM users
       WHERE email = $1`,
      [email]
    );

    if (user.length === 0) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        msg: "Invalid email or password",
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user[0].password);
    if (!isMatch) {
      console.error(`Password mismatch for user: ${email}`);
      return res.status(StatusCodes.UNAUTHORIZED).json({
        msg: "Invalid email or password",
      });
    }

    // Create token with role information
    const { id, name, role: userRole } = user[0];
    const token = jwt.sign(
      { id, name, role: userRole },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(StatusCodes.OK).json({
      msg: "Login successful",
      token,
      user: {
        id,
        name,
        email: user[0].email,
        role: userRole,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      msg: "Login failed",
      error: error.message,
    });
  }
};

// ========== Check User ==========
async function checkUser(req, res) {
  try {
    const { name, id, role } = req.user;
    res.status(StatusCodes.OK).json({
      msg: "Valid user",
      name,
      id,
      role,
    });
  } catch (error) {
    console.error("Check user error:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      msg: "Error verifying user",
    });
  }
}

// ========== Get Full Name ==========
async function getFullName(req, res) {
  try {
    const { id } = req.user;
    const { rows: userData } = await DBConnection.query(
      "SELECT name FROM users WHERE id = $1",
      [id]
    );

    if (userData.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        msg: "User not found",
      });
    }

    res.status(StatusCodes.OK).json({
      fullname: userData[0].name,
    });
  } catch (error) {
    console.error("Get full name error:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      msg: "Error fetching user data",
    });
  }
}

// ========== Get Total Users Only ==========
async function getUserStats(req, res) {
  try {
    const { rows } = await DBConnection.query(
      'SELECT COUNT(*) AS "totalUsers" FROM users'
    );

    res.status(StatusCodes.OK).json({
      totalUsers: parseInt(rows[0].totalUsers),
    });
  } catch (error) {
    console.error("Get user count error:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      msg: "Error fetching user count",
      error: error.message,
    });
  }
}

// ========== Get All Names and Roles ==========
async function getAllUserNamesAndProfessions(req, res) {
  try {
    const { rows: users } = await DBConnection.query(
      "SELECT id, name, role FROM users"
    );

    const result = users.map((user) => ({
      id: user.id,
      name: user.name,
      role: user.role,
    }));

    res.status(StatusCodes.OK).json({ users: result });
  } catch (error) {
    console.error("Error fetching user names and roles:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      msg: "Error fetching user data",
      error: error.message,
    });
  }
}

// ========== Delete User ==========
async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    await DBConnection.query("DELETE FROM users WHERE id = $1", [id]);
    res.status(StatusCodes.OK).json({ msg: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      msg: "Failed to delete user",
      error: error.message,
    });
  }
}

// ========== Exports ==========
module.exports = {
  login,
  register,
  checkUser,
  getFullName,
  getUserStats,
  getAllUserNamesAndProfessions,
  deleteUser,
};
