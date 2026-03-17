const express = require("express");
const {
  createBooking,
  getUserBookings,
  getPartnerBookings,
  updateBookingStatus
} = require("../controllers/booking.controller");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// POST /bookings
router.post("/", authMiddleware, roleMiddleware("customer"), createBooking);

// GET /bookings/user
router.get("/user", authMiddleware, roleMiddleware("customer"), getUserBookings);

// GET /bookings/partner
router.get("/partner", authMiddleware, roleMiddleware("partner", "admin"), getPartnerBookings);

// PUT /bookings/status
router.put(
  "/status",
  authMiddleware,
  roleMiddleware("partner", "admin"),
  updateBookingStatus
);

module.exports = router;

