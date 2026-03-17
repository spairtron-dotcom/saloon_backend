const Booking = require("../models/Booking");
const { getIO } = require("../socket");
const { findNearbyAvailablePartners } = require("../services/partnerMatchingService");

async function createBooking(req, res) {
  try {
    const { services, date, time, address, partnerLocation } = req.body;

    // 1. Store booking
    const booking = await Booking.create({
      userId: req.user._id,
      services,
      date,
      time,
      address,
      location:
        partnerLocation && partnerLocation.lng != null && partnerLocation.lat != null
          ? {
              type: "Point",
              coordinates: [partnerLocation.lng, partnerLocation.lat]
            }
          : undefined
    });

    const io = getIO();

    // 2. Find nearby available partners (if coordinates provided)
    let nearbyPartners = [];
    if (partnerLocation && partnerLocation.lng != null && partnerLocation.lat != null) {
      nearbyPartners = await findNearbyAvailablePartners({
        lng: partnerLocation.lng,
        lat: partnerLocation.lat
      });
    }

    // 3. Send booking request to partner rooms over Socket.io
    nearbyPartners.forEach((partner) => {
      const payload = {
        booking,
        customerId: req.user._id
      };
      // legacy event
      io.to(`partner_${partner._id.toString()}`).emit("booking:request", payload);
      // spec event
      io.to(`partner_${partner._id.toString()}`).emit("booking_request", payload);
    });

    // Also notify customer that booking is created and searching for partner
    io.to(`user_${req.user._id.toString()}`).emit("booking:created", {
      booking,
      nearbyPartnerCount: nearbyPartners.length
    });

    return res.status(201).json({
      booking,
      nearbyPartnerCount: nearbyPartners.length
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to create booking" });
  }
}

async function getUserBookings(req, res) {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate("partnerId")
      .populate("services.service");
    return res.json(bookings);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch bookings" });
  }
}

async function getPartnerBookings(req, res) {
  try {
    // For simplicity we treat the authenticated partner user's id
    // as the booking.partnerId reference.
    const partnerId = req.user._id;
    const bookings = await Booking.find({ partnerId })
      .populate("userId")
      .populate("services.service");
    return res.json(bookings);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch partner bookings" });
  }
}

async function updateBookingStatus(req, res) {
  try {
    const { bookingId, status, paymentStatus } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (status) {
      // 4. Partner accepts booking (assignment)
      if (status === "accepted" && !booking.partnerId && req.user) {
        booking.partnerId = req.user._id;
      }
      booking.status = status;
    }
    if (paymentStatus) {
      booking.paymentStatus = paymentStatus;
    }

    await booking.save();

    // 5. Real-time updates to both customer and partner
    try {
      const io = getIO();

      if (booking.partnerId) {
        io.to(`partner_${booking.partnerId.toString()}`).emit("booking:updated", booking);
        io.to(`partner_${booking.partnerId.toString()}`).emit("booking_status_update", booking);
      }

      io.to(`user_${booking.userId.toString()}`).emit("booking:updated", booking);
      io.to(`user_${booking.userId.toString()}`).emit("booking_status_update", booking);

      // Explicit event when partner is assigned so customer sees it instantly
      if (status === "accepted" && booking.partnerId) {
        io.to(`user_${booking.userId.toString()}`).emit("booking:assigned", booking);
      }
    } catch {
      // ignore socket errors
    }

    return res.json(booking);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update booking" });
  }
}

module.exports = {
  createBooking,
  getUserBookings,
  getPartnerBookings,
  updateBookingStatus
};

