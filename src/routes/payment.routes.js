const express = require("express");
const {
  createOrder,
  verifyPayment,
  listPayments,
} = require("../controllers/payment.controller");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// POST /payments/create-order
router.post(
  "/create-order",
  authMiddleware,
  roleMiddleware("customer"),
  createOrder,
);

// POST /payments/verify
router.post(
  "/verify",
  authMiddleware,
  roleMiddleware("customer"),
  verifyPayment,
);

// GET /payments (admin)
router.get("/", authMiddleware, roleMiddleware("admin"), listPayments);

module.exports = router;

