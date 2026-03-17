const Partner = require("../models/Partner");

/**
 * Find nearby available partners using geo query.
 * Expects coordinates in [lng, lat].
 */
async function findNearbyAvailablePartners({ lng, lat, maxDistanceMeters = 5000 }) {
  if (lng == null || lat == null) {
    return [];
  }

  return Partner.find({
    availability: "available",
    location: {
      $near: {
        $geometry: { type: "Point", coordinates: [lng, lat] },
        $maxDistance: maxDistanceMeters
      }
    }
  });
}

module.exports = {
  findNearbyAvailablePartners
};

