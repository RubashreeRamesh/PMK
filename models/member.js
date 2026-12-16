const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
  {
    memberNumber: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    contact: {
      type: String,
      required: true,
    },
    district: {
      type: String,
      required: true,
    },
    area: {
      type: String,
      required: true,
    },
    registrationDate: {
      type: Date,
      default: Date.now,
    },
    volunteerConsent: {
      type: Boolean,
      default: false,
    },
    status: {
  type: String,
  enum: ["pending", "approved", "rejected"],
  default: "pending"
},
    photo: {
  type: String,
  default: "",
},
  },
  { timestamps: true }
);

module.exports = mongoose.model("Member", memberSchema);