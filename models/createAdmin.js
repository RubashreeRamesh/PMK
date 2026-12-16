require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./Admin");

async function createAdmins() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const admins = [
      {
        name: process.env.ADMIN1_NAME,
        username: process.env.ADMIN1_USERNAME,
        password: process.env.ADMIN1_PASSWORD
      },
      {
        name: process.env.ADMIN2_NAME,
        username: process.env.ADMIN2_USERNAME,
        password: process.env.ADMIN2_PASSWORD
      }
    ];

    for (const admin of admins) {
      if (!admin.name || !admin.username || !admin.password) {
        throw new Error("Admin details are missing in .env");
      }

      const hashedPassword = await bcrypt.hash(admin.password, 12);

      await Admin.findOneAndUpdate(
        { username: admin.username },
        {
          name: admin.name,
          username: admin.username,
          password: hashedPassword
        },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Two Admin accounts created successfully");
  } catch (error) {
    console.error("Admin setup error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmins();