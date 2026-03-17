const Review = require("../models/Review");

async function createReview(req, res) {
  try {
    const { bookingId, partnerId, rating, comment } = req.body;
    const review = await Review.create({
      bookingId,
      userId: req.user._id,
      partnerId,
      rating,
      comment,
    });
    return res.status(201).json(review);
  } catch (err) {
    return res.status(500).json({ message: "Failed to create review" });
  }
}

async function getReviews(req, res) {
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

async function getPartnerReviews(req, res) {
  try {
    const { partnerId } = req.params;
    const reviews = await Review.find({ partnerId })
      .populate("bookingId")
      .populate("userId")
      .sort({ createdAt: -1 });
    return res.json(reviews);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch partner reviews" });
  }
}

module.exports = {
  createReview,
  getReviews,
  getPartnerReviews,
};

