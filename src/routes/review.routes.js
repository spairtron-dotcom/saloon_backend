const express = require("express");
const {
  createReview,
  getReviews,
  getPartnerReviews,
} = require("../controllers/review.controller");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// POST /reviews
router.post(
  "/",
  authMiddleware,
  roleMiddleware("customer"),
  createReview,
);

// GET /reviews (admin)
router.get("/", authMiddleware, roleMiddleware("admin"), getReviews);

// GET /reviews/partner/:partnerId
router.get(
  "/partner/:partnerId",
  authMiddleware,
  roleMiddleware("admin", "partner"),
  getPartnerReviews,
);

module.exports = router;

