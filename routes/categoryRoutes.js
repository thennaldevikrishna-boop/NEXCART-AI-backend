const express = require("express");
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Product = require("../models/Product");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

function toSlug(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// GET all categories with product counts
router.get("/", async (req, res) => {
  try {
    const [categories, counts] = await Promise.all([
      Category.find().sort({ name: 1 }).lean(),
      Product.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } }
      ])
    ]);

    const countMap = new Map(
      counts.map((entry) => [String(entry._id), entry.count])
    );

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0
    }));

    res.status(200).json({ categories: enriched });
  } catch (error) {
    res.status(500).json({ message: "Unable to load categories." });
  }
});

// CREATE category (protected)
router.post("/", protect, async (req, res) => {
  try {
    const { name, description = "", icon = "Tag" } = req.body;
    const trimmedName = typeof name === "string" ? name.trim() : "";

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      return res.status(400).json({
        message: "Category name must be between 2 and 60 characters"
      });
    }

    const slug = toSlug(trimmedName);
    if (!slug) {
      return res.status(400).json({ message: "Invalid category name" });
    }

    const existing = await Category.findOne({
      $or: [{ slug }, { name: new RegExp(`^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") }]
    });

    if (existing) {
      return res.status(400).json({ message: "Category already exists" });
    }

    const category = await Category.create({
      name: trimmedName,
      slug,
      description: typeof description === "string" ? description.trim() : "",
      icon: typeof icon === "string" && icon.trim() ? icon.trim() : "Tag"
    });

    res.status(201).json({
      message: "Category created successfully",
      category
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to create category." });
  }
});

// UPDATE category (protected)
router.put("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    const { name, description, icon } = req.body;
    const updates = {};

    if (name !== undefined) {
      const trimmedName = typeof name === "string" ? name.trim() : "";
      if (trimmedName.length < 2 || trimmedName.length > 60) {
        return res.status(400).json({
          message: "Category name must be between 2 and 60 characters"
        });
      }
      updates.name = trimmedName;
      updates.slug = toSlug(trimmedName);
    }

    if (description !== undefined) {
      updates.description = typeof description === "string" ? description.trim() : "";
    }

    if (icon !== undefined && typeof icon === "string" && icon.trim()) {
      updates.icon = icon.trim();
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (updates.name) {
      await Product.updateMany(
        { category: category._id },
        { $set: { categoryName: category.name } }
      );
    }

    res.status(200).json({
      message: "Category updated successfully",
      category
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Category name already exists" });
    }
    res.status(500).json({ message: "Unable to update category." });
  }
});

// DELETE category (protected)
router.delete("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    const linkedProducts = await Product.countDocuments({ category: req.params.id });
    if (linkedProducts > 0) {
      return res.status(400).json({
        message: "Cannot delete category while products belong to it"
      });
    }

    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Unable to delete category." });
  }
});

module.exports = router;
