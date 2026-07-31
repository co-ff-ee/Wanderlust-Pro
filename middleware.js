const Listing = require("./models/listing");
const Review = require("./models/review");

const ExpressError = require("./utils/ExpressError.js");
const { reviewSchema } = require("./schema.js");

module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ success: false, error: "You must be logged in." });
  }
  next();
};

module.exports.isOwner = async (req, res, next) => {
  let id = req.params.id.trim();
  let listing = await Listing.findById(id);
  if (!listing) {
    return res.status(404).json({ success: false, error: "Listing not found." });
  }
  if (!listing.owner.equals(req.user._id)) {
    return res.status(403).json({ success: false, error: "Not authorized to modify this listing." });
  }
  next();
};

module.exports.isReviewAuthor = async (req, res, next) => {
  let { reviewId } = req.params;
  let review = await Review.findById(reviewId);
  if (!review) {
    return res.status(404).json({ success: false, error: "Review not found." });
  }
  if (!review.author.equals(req.user._id)) {
    return res.status(403).json({ success: false, error: "Not authorized to delete this review." });
  }
  next();
};

module.exports.validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};
