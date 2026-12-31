const express = require("express");
const Notification = require("../models/Notification");
const auth = require("../middlewares/auth");

const router = express.Router();
router.use(auth);

// GET /api/notifications
router.get("/", async (req, res) => {
  try {
    const notifications = await Notification.find({
      userId: req.user.userId,
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    return res.json(notifications);
  } catch (err) {
    return res.status(500).json({ message: "Failed to load notifications" });
  }
});

// PATCH /api/notifications/seen-all
router.patch("/seen-all", async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.userId, seen: false },
      { $set: { seen: true } }
    );
    return res.json({ message: "All notifications marked as read" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to mark notifications seen" });
  }
});

// PATCH /api/notifications/:id/seen
router.patch("/:id/seen", async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { $set: { seen: true } },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }
    return res.json(notification);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update notification" });
  }
});

module.exports = router;
