require("dotenv").config();
const dns = require("dns");
dns.setServers(["1.1.1.1","1.0.0.1"]);
const mongoose = require("mongoose");
const userRoutes = require("./models/routes/userRoutes");
const eventRoutes = require("./models/routes/eventRoutes.js");
const mediaRoutes = require("./models/routes/mediaRoutes.js");
const memberRoutes = require("./models/routes/memberRoutes.js");
const adminRoutes = require("./models/adminRoutes.js");
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const app = express();
app.set("trust proxy", 1);
app.use(cors());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((error) => console.error("MongoDB Error:", error.message));
app.use(express.json());
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/admin", adminRoutes);
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

app.post("/api/upload", upload.single("media"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  res.json({
    message: "File uploaded successfully",
fileUrl: `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`,  });
});
app.get("/", (req, res) => {
  res.send("Tamil Admin App Backend is Running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend is working successfully"
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});