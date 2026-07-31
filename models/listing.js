const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  image: {
    filename: { type: String, default: "listingimage" },
    url: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=60",
      set: (v) =>
        v === ""
          ? "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=60"
          : v,
    },
  },
  price: Number,
  location: String,
  country: String,
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  // Clean single definition of owner
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  geometry: {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  },
  maxGuests: {
    type: Number,
    required: true,
    min: 1,
  },
  amenities: [
    { type: String }, // e.g., ["WiFi", "Pool", "Air Conditioning", "Kitchen"]
  ],
  category: {
    type: String, // e.g., "Beachfront", "Cabin", "Mansion"
    enum: [
      "Beachfront",
      "Mountain",
      "Forest",
      "Lakefront",
      "Ski-in/out",
      "Desert",
      "Cabin",
      "Mansion",
      "City",
      "Countryside",
    ], // Strict validation
  },
});

listingSchema.index({ category: 1 });
listingSchema.index({ price: 1 });
listingSchema.index({ maxGuests: 1 });

listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
