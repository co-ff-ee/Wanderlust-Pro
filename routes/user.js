const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const passport = require("passport");

// 1. Check if user is currently logged in (React will call this on page load)
router.get("/me", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ success: true, user: req.user });
  } else {
    res.json({ success: false, user: null });
  }
});

// 2. Register a new user
router.post("/signup", async (req, res) => {
  try {
    let { username, email, password } = req.body;
    const newUser = new User({ email, username });

    // Passport's register method hashes the password and saves to DB
    const registeredUser = await User.register(newUser, password);

    // Automatically log them in after registration
    req.login(registeredUser, (err) => {
      if (err) {
        return res.status(500).json({ success: false, error: err.message });
      }
      res.status(200).json({
        success: true,
        message: "Welcome to Wanderlust Pro!",
        user: registeredUser,
      });
    });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

// 3. Login an existing user
// We use passport.authenticate middleware. If it fails, it sends a 401 Unauthorized.
router.post(
  "/login",
  passport.authenticate("local", { failWithError: true }),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      user: req.user,
    });
  },
  (err, req, res, next) => {
    // Custom error handler for failed login (wrong password/username)
    res
      .status(401)
      .json({ success: false, error: "Invalid username or password." });
  },
);

// 4. Logout
router.get("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ success: false, error: "Logout failed" });
    }
    res.status(200).json({ success: true, message: "Logged out successfully" });
  });
});

module.exports = router;
