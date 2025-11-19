const express = require("express");
const router = express.Router();
const auth = require("../middleware/AuthMiddleware");

const {
  createIssue,
  getIssuesByProject,
  getAllIssues,
  updateIssue,
} = require("../controller/issueController");

// All routes are protected
router.post("/create", auth, createIssue);
router.get("/project/:projectId", auth, getIssuesByProject);
router.get("/all", auth, getAllIssues);
router.put("/update/:id", auth, updateIssue);

module.exports = router;

