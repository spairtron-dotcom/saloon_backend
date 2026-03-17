const Booking = require("../models/Booking");
const User = require("../models/User");
const Partner = require("../models/Partner");
const Service = require("../models/Service");
const Payment = require("../models/Payment");
const Review = require("../models/Review");

async function getDashboardStats(req, res) {
  try {
    const [totalUsers, totalPartners, totalBookings, payments] =
      await Promise.all([
        User.countDocuments({ role: "customer" }),
        Partner.countDocuments(),
        Booking.countDocuments(),
        Payment.find({ status: "paid" }),
      ]);

    const revenueByMonthMap = new Map();
    payments.forEach((p) => {
      const d = p.createdAt;
      const key = `${d.getFullYear()}-${(d.getMonth() + 1)
        .toString()
        .padStart(2, "0")}`;
      revenueByMonthMap.set(
        key,
        (revenueByMonthMap.get(key) || 0) + p.amount,
      );
    });

    const revenueByMonth = Array.from(revenueByMonthMap.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([month, amount]) => ({ month, amount }));

    return res.json({
      totalUsers,
      totalPartners,
      totalBookings,
      revenueByMonth,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
}

async function listUsers(req, res) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch users" });
  }
}

async function listPartners(req, res) {
  try {
    const partners = await Partner.find().sort({ createdAt: -1 });
    return res.json(partners);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch partners" });
  }
}

async function listServices(req, res) {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    return res.json(services);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch services" });
  }
}

async function listBookings(req, res) {
  try {
    const bookings = await Booking.find()
      .populate("userId")
      .populate("partnerId")
      .populate("services.service")
      .sort({ createdAt: -1 });
    return res.json(bookings);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch bookings" });
  }
}

async function listPayments(req, res) {
  try {
    const payments = await Payment.find()
      .populate("bookingId")
      .sort({ createdAt: -1 });
    return res.json(payments);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch payments" });
  }
}

async function listReviews(req, res) {
  try {
    const reviews = await Review.find()
      .populate("bookingId")
      .populate("userId")
      .populate("partnerId")
      .sort({ createdAt: -1 });
    return res.json(reviews);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch reviews" });
  }
}

module.exports = {
  getDashboardStats,
  listUsers,
  listPartners,
  listServices,
  listBookings,
  listPayments,
  listReviews,
};

