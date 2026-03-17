const Payment = require("../models/Payment");
const Booking = require("../models/Booking");

// In real production, integrate official Razorpay SDK here.

async function createOrder(req, res) {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId).populate(
      "services.service"
    );
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Derive amount from booking services (sum of service.price * quantity)
    let amountRupees = 0;
    booking.services.forEach((item) => {
      const service = item.service;
      const qty = item.quantity || 1;
      if (service && typeof service.price === "number") {
        amountRupees += service.price * qty;
      }
    });
    const amount = Math.round(amountRupees * 100); // convert to paise

    const payment = await Payment.create({
      bookingId,
      amount,
      status: "pending",
      provider: "razorpay",
    });

    // TODO: call Razorpay Orders API and use real orderId/keyId
    const fakeOrderId = payment._id.toString();

    return res.status(201).json({
      orderId: fakeOrderId,
      amount,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_key",
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to create payment order" });
  }
}

async function verifyPayment(req, res) {
  try {
    const {
      bookingId,
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
    } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const payment = await Payment.findOne({ bookingId });
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    // TODO: verify signature using Razorpay secret on server side
    const isValid = !!razorpayPaymentId && !!razorpaySignature;
    if (!isValid) {
      payment.status = "failed";
      await payment.save();
      return res.status(400).json({ message: "Payment verification failed" });
    }

    payment.status = "paid";
    payment.transactionId = razorpayPaymentId;
    await payment.save();

    booking.paymentStatus = "paid";
    await booking.save();

    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ message: "Failed to verify payment" });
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

module.exports = {
  createOrder,
  verifyPayment,
  listPayments,
};

