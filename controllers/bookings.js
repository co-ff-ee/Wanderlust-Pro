const mongoose = require("mongoose");
const Booking = require("../models/booking");
const Listing = require("../models/listing");

module.exports.createBooking = async (req, res) => {
  const { id } = req.params;
  const { checkIn, checkOut, guests } = req.body;
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  if (isNaN(checkInDate) || isNaN(checkOutDate))
    return res.status(400).json({ success: false, error: "Invalid dates." });
  if (checkInDate >= checkOutDate)
    return res
      .status(400)
      .json({ success: false, error: "Check-out must be after check-in." });
  if (checkInDate < todayStart)
    return res
      .status(400)
      .json({ success: false, error: "Check-in cannot be in the past." });

  const listing = await Listing.findById(id);
  if (!listing)
    return res
      .status(404)
      .json({ success: false, error: "Listing not found." });
  if (Number(guests) > (listing.maxGuests || 1))
    return res
      .status(400)
      .json({
        success: false,
        error: `Sleeps up to ${listing.maxGuests} guests.`,
      });

  const nights = Math.ceil((checkOutDate - checkInDate) / 86400000);
  const totalPrice = nights * listing.price;

  const session = await mongoose.startSession();
  try {
    let newBooking;
    await session.withTransaction(async () => {
      // Overlap check + insert in one transaction — prevents two users
      // double-booking the same dates in a race condition.
      const overlapping = await Booking.findOne({
        listing: id,
        status: "confirmed",
        checkIn: { $lt: checkOutDate },
        checkOut: { $gt: checkInDate },
      }).session(session);
      if (overlapping) throw new Error("DATES_UNAVAILABLE");

      const created = await Booking.create(
        [
          {
            listing: id,
            user: req.user._id,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            guests: Number(guests),
            totalPrice,
          },
        ],
        { session },
      );
      newBooking = created[0];
    });
    res.status(201).json({ success: true, data: newBooking });
  } catch (err) {
    if (err.message === "DATES_UNAVAILABLE") {
      return res
        .status(409)
        .json({
          success: false,
          error: "Those dates were just booked. Try different dates.",
        });
    }
    console.error("Booking Error:", err);
    res
      .status(500)
      .json({ success: false, error: "Could not complete booking." });
  } finally {
    await session.endSession();
  }
};

module.exports.getBookedDates = async (req, res) => {
  try {
    const bookings = await Booking.find(
      { listing: req.params.id, status: "confirmed" },
      "checkIn checkOut",
    );
    res.status(200).json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("listing")
      .sort({ checkIn: -1 });
    res.status(200).json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking)
      return res.status(404).json({ success: false, error: "Not found." });
    if (booking.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, error: "Not authorized." });
    booking.status = "cancelled";
    await booking.save();
    res.status(200).json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
