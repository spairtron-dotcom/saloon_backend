const express = require("express");
const {
  getDashboardStats,
  listUsers,
  listPartners,
  listServices,
  listBookings,
  listPayments,
  listReviews,
} = require("../controllers/admin.controller");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authMiddleware, roleMiddleware("admin"));

router.get("/dashboard", getDashboardStats);
router.get("/users", listUsers);
router.get("/partners", listPartners);
router.get("/services", listServices);
router.get("/bookings", listBookings);
router.get("/payments", listPayments);
router.get("/reviews", listReviews);

module.exports = router;

