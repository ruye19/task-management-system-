const express = require("express");
const router = express.Router();
const auth = require("../middleware/AuthMiddleware");

const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
} = require("../controller/notificationController");

// All routes are protected
router.get("/", auth, getNotifications);
router.get("/unread-count", auth, getUnreadCount);
router.put("/read/:id", auth, markAsRead);
router.put("/read-all", auth, markAllAsRead);

module.exports = router;

