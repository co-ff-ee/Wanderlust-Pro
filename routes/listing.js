const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner } = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const bookingController = require("../controllers/bookings.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

// Get all listings (supports ?category=&country=&minPrice=&maxPrice=)
router.get("/", wrapAsync(listingController.index));

// AI search
router.post("/ai-search", wrapAsync(listingController.aiSearch));

// Create a new listing
router.post(
  "/create",
  isLoggedIn,
  upload.single("image"),
  wrapAsync(listingController.createListing),
);

router.get("/my-listings", isLoggedIn, listingController.getUserListings);

// Get a single listing
router.get("/:id", wrapAsync(listingController.showListing));

// Update a listing
router.put(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  upload.single("image"),
  wrapAsync(listingController.updateListing),
);

// Delete a listing
router.delete("/:id", isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));

router.post("/:id/summarize-reviews", wrapAsync(listingController.summarizeReviews));

// Bookings (listing-scoped)
router.post("/:id/bookings", isLoggedIn, wrapAsync(bookingController.createBooking));
router.get("/:id/booked-dates", wrapAsync(bookingController.getBookedDates));

module.exports = router;
