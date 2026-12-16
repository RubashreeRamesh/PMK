const express = require("express");
const multer = require("multer");
const path = require("path");
const Event = require("../event");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = file.mimetype.startsWith("image/") ||
                    file.mimetype.startsWith("video/");
    cb(null, allowed);
  },
});

router.post("/:eventId", upload.single("media"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please select an image or video" });
    }

    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const type = req.file.mimetype.startsWith("image/") ? "image" : "video";

    event.media.push({
      url: `http://localhost:5000/uploads/${req.file.filename}`,
      type,
    });

    await event.save();

    res.json({
      message: "Media uploaded successfully",
      media: event.media,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
router.delete("/:eventId/:mediaId", async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const media = event.media.id(req.params.mediaId);

    if (!media) {
      return res.status(404).json({ message: "Media not found" });
    }

    const filename = path.basename(new URL(media.url).pathname);

    const fs = require("fs");
    const filePath = path.join(__dirname, "../../uploads", filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    media.deleteOne();
    await event.save();

    res.json({ message: "Media deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});