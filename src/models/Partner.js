const mongoose = require("mongoose");

const partnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    skills: [{ type: String }],
    experience: { type: String },
    documents: [{ type: String }], // file paths / URLs
    rating: { type: Number, default: 0 },
    availability: {
      type: String,
      default: "available"
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },
      coordinates: {
        type: [Number],
        default: [0, 0] // [lng, lat]
      }
    }
  },
  { timestamps: true }
);

partnerSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Partner", partnerSchema);

