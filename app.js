if (process.env.NODE_ENV != "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cors = require("cors");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const passport = require("passport");
const localStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const dbUrl = process.env.ATLASDB_URL;

const allowedOrigins = (
  process.env.CORS_ORIGIN || "http://localhost:5173"
).split(",");

async function main() {
  await mongoose.connect(dbUrl);
  console.log("Connected to MongoDB Atlas");
}
main().catch((err) => console.error(err));

// --- Middlewares ---
// 1. CORS: Allow React frontend to connect and send credentials
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

// 2. Parse incoming JSON requests (Crucial for REST APIs)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Session Setup ---
const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: { secret: process.env.SECRET },
  touchAfter: 24 * 3600,
});

store.on("error", (err) => {
  console.log("ERROR in Mongo Session Store", err);
});

app.set("trust proxy", 1);

const sessionOptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  },
};

app.use(session(sessionOptions));

// --- Passport Config ---
app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// --- Global Middleware ---
// We no longer use flash() because REST APIs shouldn't use server-side flash messages.
// Instead, we just pass the user object if they are logged in.
app.use((req, res, next) => {
  res.locals.currUser = req.user;
  next();
});

// --- Routes ---
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/user", userRouter);
app.use("/bookings", require("./routes/bookings.js"));

// --- Error Handling ---
// 404 Route
app.all("/*splat", (req, res, next) => {
  next(new ExpressError(404, "Endpoint not Found"));
});

// Global Error Handler - Now returns JSON!
app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong" } = err;
  res.status(statusCode).json({
    success: false,
    error: message,
  });
});

app.listen(8080, () => {
  console.log("Server is running on port 8080");
});
