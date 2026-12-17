const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const protect = require("./middleware/authMiddleware");

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    address: user.address || "",
    role: user.role || "customer",
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

// Register API
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const trimmedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!trimmedName || !normalizedEmail || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      return res.status(400).json({
        message: "Name must be between 2 and 80 characters"
      });
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    if (typeof password !== "string" || password.length < 8 || password.length > 128) {
      return res.status(400).json({
        message: "Password must be between 8 and 128 characters"
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword
    });

    res.status(201).json({
      message: "Registration successful!",
      userId: user._id,
      user: sanitizeUser(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already registered" });
    }
    res.status(500).json({ message: "Registration failed. Please try again." });
  }
});

// Login API
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Server authentication configuration error" });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful!",
      token,
      user: sanitizeUser(user)
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed. Please try again." });
  }
});

// Protected Profile API (GET)
router.get("/profile", protect, async (req, res) => {
  res.status(200).json({
    user: sanitizeUser(req.user)
  });
});

// Protected Profile API (UPDATE)
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const updates = {};

    if (name !== undefined) {
      const trimmedName = typeof name === "string" ? name.trim() : "";
      if (trimmedName.length < 2 || trimmedName.length > 80) {
        return res.status(400).json({
          message: "Name must be between 2 and 80 characters"
        });
      }
      updates.name = trimmedName;
    }

    if (phone !== undefined) {
      const trimmedPhone = typeof phone === "string" ? phone.trim() : "";
      if (trimmedPhone && !/^[+\d\s()-]{7,20}$/.test(trimmedPhone)) {
        return res.status(400).json({
          message: "Please enter a valid phone number"
        });
      }
      updates.phone = trimmedPhone;
    }

    if (address !== undefined) {
      const trimmedAddress = typeof address === "string" ? address.trim() : "";
      if (trimmedAddress.length > 300) {
        return res.status(400).json({
          message: "Address must be 300 characters or fewer"
        });
      }
      updates.address = trimmedAddress;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully!",
      user: sanitizeUser(updatedUser)
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to update profile. Please try again." });
  }
});

// Protected Logout API (acknowledges session termination)
router.post("/logout", protect, (req, res) => {
  res.status(200).json({
    message: "Logged out successfully"
  });
});

module.exports = router;
