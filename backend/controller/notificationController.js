const db = require("../db/dbConfig");
const { StatusCodes } = require("http-status-codes");

// GET ALL NOTIFICATIONS FOR LOGGED-IN USER
exports.getNotifications = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await db.query(
      `SELECT * FROM notifications 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [userId]
    );

    res.status(StatusCodes.OK).json(result.rows);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error fetching notifications",
      error: error.message,
    });
  }
};

// MARK NOTIFICATION AS READ
exports.markAsRead = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    // Check if notification exists and belongs to user
    const notificationCheck = await db.query(
      "SELECT id FROM notifications WHERE id = $1 AND user_id = $2",
      [id, userId]
    );

    if (notificationCheck.rows.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "Notification not found or unauthorized",
      });
    }

    // Update read status
    const result = await db.query(
      `UPDATE notifications SET read_status = true WHERE id = $1 RETURNING *`,
      [id]
    );

    res.status(StatusCodes.OK).json({
      message: "Notification marked as read",
      notification: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating notification:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error updating notification",
      error: error.message,
    });
  }
};

// MARK ALL NOTIFICATIONS AS READ
exports.markAllAsRead = async (req, res) => {
  const userId = req.user.id;

  try {
    await db.query(
      `UPDATE notifications SET read_status = true WHERE user_id = $1`,
      [userId]
    );

    res.status(StatusCodes.OK).json({
      message: "All notifications marked as read",
    });
  } catch (error) {
    console.error("Error updating notifications:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error updating notifications",
      error: error.message,
    });
  }
};

// GET UNREAD NOTIFICATION COUNT
exports.getUnreadCount = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await db.query(
      `SELECT COUNT(*) AS count FROM notifications 
       WHERE user_id = $1 AND read_status = false`,
      [userId]
    );

    res.status(StatusCodes.OK).json({
      unreadCount: parseInt(result.rows[0].count),
    });
  } catch (error) {
    console.error("Error fetching unread count:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Error fetching unread count",
      error: error.message,
    });
  }
};

