const express = require("express");
const {
  getPartners,
  updateLocation,
  updateStatus,
} = require("../controllers/partner.controller");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// GET /partners
router.get("/", getPartners);

// PUT /partners/location
router.put(
  "/location",
  authMiddleware,
  roleMiddleware("partner"),
  updateLocation
);

// PUT /partners/status
router.put(
  "/status",
  authMiddleware,
  roleMiddleware("admin"),
  updateStatus,
);

module.exports = router;

