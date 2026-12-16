const express = require("express");
const router = express.Router();
const Member = require("../member");
const multer = require("multer");
const path = require("path");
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
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// Register Member
router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const {
  name,
  contact,
  district,
  area,
  volunteerConsent,
} = req.body;

const photo = req.file
  ? `http://localhost:5000/uploads/${req.file.filename}`
  : "";

    if (!name || !contact || !district || !area) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    const memberCount = await Member.countDocuments();
    const memberNumber = "MEM" + String(memberCount + 1).padStart(4, "0");

    const member = new Member({
      memberNumber,
      name,
      contact,
      district,
      area,
      volunteerConsent,
      photo,
    });

    await member.save();

    res.status(201).json({
      message: "Member registered successfully",
      member,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get All Members
router.get("/", async (req, res) => {
  try {
    const members = await Member.find().sort({ createdAt: -1 });
    res.json(members);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// Update Member Status
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Invalid status"
      });
    }

    const member = await Member.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!member) {
      return res.status(404).json({
        message: "Member not found"
      });
    }

    res.json({
      message: "Member status updated successfully",
      member
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;