const mongoose = require("mongoose");
const { ROLES } = require("../config/roles");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CUSTOMER
    },
    phone: { type: String, required: true },
    avatarUrl: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);


