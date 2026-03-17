const Partner = require("../models/Partner");

async function getPartners(req, res) {
  try {
    const partners = await Partner.find();
    return res.json(partners);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch partners" });
  }
}

async function updateLocation(req, res) {
  try {
    const { lng, lat } = req.body;
    const partnerId = req.user._id;
    const partner = await Partner.findById(partnerId);
    if (!partner) {
      return res.status(404).json({ message: "Partner not found" });
    }

    partner.location = {
      type: "Point",
      coordinates: [lng, lat]
    };

    await partner.save();

    // emit realtime location update
    try {
      const { getIO } = require("../socket");
      const io = getIO();
      io.to(`partner_${partnerId.toString()}`).emit("partner_location_update", {
        partnerId: partnerId.toString(),
        lng,
        lat
      });
    } catch {
      // ignore socket errors
    }

    return res.json(partner);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update location" });
  }
}

async function updateStatus(req, res) {
  try {
    const { partnerId, status } = req.body;
    const partner = await Partner.findByIdAndUpdate(
      partnerId,
      { availability: status },
      { new: true }
    );
    if (!partner) {
      return res.status(404).json({ message: "Partner not found" });
    }
    return res.json(partner);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update partner status" });
  }
}

module.exports = {
  getPartners,
  updateLocation,
  updateStatus
};

