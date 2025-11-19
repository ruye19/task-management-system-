const { StatusCodes } = require("http-status-codes");
const dotenv = require("dotenv");
dotenv.config();
const jwt = require("jsonwebtoken");

async function autMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  // First check if header exists and has correct format
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(StatusCodes.UNAUTHORIZED)
      .json({
        msg: "Authentication Invalid: Missing or malformed authorization header",
      });
  }

  // Now safely split the token
  const token = authHeader.split(" ")[1];
  console.log(token, "now");

  try {
    const { name, id, role } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { name, id, role };
    console.log(req.user);
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    return res
      .status(StatusCodes.UNAUTHORIZED) // Changed from INTERNAL_SERVER_ERROR to UNAUTHORIZED
      .json({ msg: "Authentication Invalid: Invalid token" });
  }
}

module.exports = autMiddleware;
