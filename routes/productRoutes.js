const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toSlug(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function resolveCategory(categoryInput) {
  if (!categoryInput) return null;

  if (mongoose.isValidObjectId(categoryInput)) {
    return Category.findById(categoryInput);
  }

  const normalized = String(categoryInput).trim();
  const slug = toSlug(normalized);
  return Category.findOne({
    $or: [
      { slug },
      { name: new RegExp(`^${escapeRegex(normalized)}$`, "i") }
    ]
  });
}

// GET /api/products (filter by category, search, price range, featured, sort)
router.get("/", async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      minPrice,
      maxPrice,
      featured,
      sort = "featured"
    } = req.query;

    const query = {};

    const trimmedCategory = String(category).trim();
    if (trimmedCategory && trimmedCategory.toLowerCase() !== "all") {
      if (mongoose.isValidObjectId(trimmedCategory)) {
        query.category = trimmedCategory;
      } else {
        query.categoryName = new RegExp(`^${escapeRegex(trimmedCategory)}$`, "i");
      }
    }

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const searchRegex = new RegExp(escapeRegex(trimmedSearch), "i");
      query.$or = [
        { name: searchRegex },
        { brand: searchRegex },
        { categoryName: searchRegex },
        { description: searchRegex },
        { tags: searchRegex }
      ];
    }

    if (minPrice !== undefined && minPrice !== "") {
      const min = Number(minPrice);
      if (Number.isNaN(min) || min < 0) {
        return res.status(400).json({ message: "minPrice must be a valid non-negative number" });
      }
      query.price = { ...(query.price || {}), $gte: min };
    }

    if (maxPrice !== undefined && maxPrice !== "") {
      const max = Number(maxPrice);
      if (Number.isNaN(max) || max < 0) {
        return res.status(400).json({ message: "maxPrice must be a valid non-negative number" });
      }
      query.price = { ...(query.price || {}), $lte: max };
    }

    if (featured === "true") {
      query.featured = true;
    }

    const sortMap = {
      featured: { featured: -1, rating: -1, createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { rating: -1, numReviews: -1 },
      newest: { createdAt: -1 }
    };

    const sortOrder = sortMap[sort] || sortMap.featured;
    const products = await Product.find(query)
      .populate("category", "name slug")
      .sort(sortOrder)
      .lean();

    res.status(200).json({
      products,
      total: products.length
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to load products." });
  }
});

// GET /api/products/:id (supports MongoDB ObjectId or slug)
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const product = mongoose.isValidObjectId(id)
      ? await Product.findById(id).populate("category", "name slug").lean()
      : await Product.findOne({ slug: id.toLowerCase() })
          .populate("category", "name slug")
          .lean();

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ product });
  } catch (error) {
    res.status(500).json({ message: "Unable to load product details." });
  }
});

// POST /api/products (protected)
router.post("/", protect, async (req, res) => {
  try {
    const {
      name,
      brand,
      category,
      price,
      originalPrice,
      description,
      image,
      rating = 4.5,
      stock = 20,
      specs = {},
      tags = [],
      featured = false
    } = req.body;

    const trimmedName = typeof name === "string" ? name.trim() : "";
    const trimmedBrand = typeof brand === "string" ? brand.trim() : "";
    const trimmedDesc = typeof description === "string" ? description.trim() : "";
    const trimmedImg = typeof image === "string" ? image.trim() : "";

    if (trimmedName.length < 2 || trimmedName.length > 150) {
      return res.status(400).json({
        message: "Product name must be between 2 and 150 characters"
      });
    }

    if (!trimmedBrand) {
      return res.status(400).json({ message: "Brand is required" });
    }

    if (!trimmedDesc) {
      return res.status(400).json({ message: "Product description is required" });
    }

    if (!trimmedImg) {
      return res.status(400).json({ message: "Product image URL is required" });
    }

    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ message: "Price must be a valid non-negative number" });
    }

    let numericOriginalPrice = null;
    if (originalPrice !== undefined && originalPrice !== null && originalPrice !== "") {
      numericOriginalPrice = Number(originalPrice);
      if (Number.isNaN(numericOriginalPrice) || numericOriginalPrice < 0) {
        return res.status(400).json({
          message: "Original price must be a valid non-negative number"
        });
      }
    }

    const numericStock = Number(stock);
    if (Number.isNaN(numericStock) || numericStock < 0) {
      return res.status(400).json({ message: "Stock must be a non-negative number" });
    }

    const numericRating = Number(rating);
    if (Number.isNaN(numericRating) || numericRating < 0 || numericRating > 5) {
      return res.status(400).json({ message: "Rating must be between 0 and 5" });
    }

    const categoryDoc = await resolveCategory(category);
    if (!categoryDoc) {
      return res.status(400).json({
        message: "Valid category ID or category name is required"
      });
    }

    let slug = toSlug(trimmedName);
    const existingSlug = await Product.findOne({ slug });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString().slice(-5)}`;
    }

    const normalizedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
      : [];

    const product = await Product.create({
      name: trimmedName,
      slug,
      brand: trimmedBrand,
      category: categoryDoc._id,
      categoryName: categoryDoc.name,
      price: numericPrice,
      originalPrice: numericOriginalPrice,
      description: trimmedDesc,
      image: trimmedImg,
      rating: numericRating,
      stock: numericStock,
      specs: specs && typeof specs === "object" && !Array.isArray(specs) ? specs : {},
      tags: normalizedTags,
      featured: Boolean(featured)
    });

    res.status(201).json({
      message: "Product created successfully",
      product
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to create product." });
  }
});

// PUT /api/products/:id (protected)
router.put("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const {
      name,
      brand,
      category,
      price,
      originalPrice,
      description,
      image,
      rating,
      stock,
      specs,
      tags,
      featured
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      const trimmedName = typeof name === "string" ? name.trim() : "";
      if (trimmedName.length < 2 || trimmedName.length > 150) {
        return res.status(400).json({
          message: "Product name must be between 2 and 150 characters"
        });
      }
      updates.name = trimmedName;
    }

    if (brand !== undefined) {
      const trimmedBrand = typeof brand === "string" ? brand.trim() : "";
      if (!trimmedBrand) {
        return res.status(400).json({ message: "Brand cannot be empty" });
      }
      updates.brand = trimmedBrand;
    }

    if (description !== undefined) {
      const trimmedDesc = typeof description === "string" ? description.trim() : "";
      if (!trimmedDesc) {
        return res.status(400).json({ message: "Description cannot be empty" });
      }
      updates.description = trimmedDesc;
    }

    if (image !== undefined) {
      const trimmedImg = typeof image === "string" ? image.trim() : "";
      if (!trimmedImg) {
        return res.status(400).json({ message: "Image URL cannot be empty" });
      }
      updates.image = trimmedImg;
    }

    if (price !== undefined) {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ message: "Price must be a non-negative number" });
      }
      updates.price = numericPrice;
    }

    if (originalPrice !== undefined) {
      if (originalPrice === null || originalPrice === "") {
        updates.originalPrice = null;
      } else {
        const numericOrig = Number(originalPrice);
        if (Number.isNaN(numericOrig) || numericOrig < 0) {
          return res.status(400).json({
            message: "Original price must be a non-negative number"
          });
        }
        updates.originalPrice = numericOrig;
      }
    }

    if (stock !== undefined) {
      const numericStock = Number(stock);
      if (Number.isNaN(numericStock) || numericStock < 0) {
        return res.status(400).json({ message: "Stock must be a non-negative number" });
      }
      updates.stock = numericStock;
    }

    if (rating !== undefined) {
      const numericRating = Number(rating);
      if (Number.isNaN(numericRating) || numericRating < 0 || numericRating > 5) {
        return res.status(400).json({ message: "Rating must be between 0 and 5" });
      }
      updates.rating = numericRating;
    }

    if (category !== undefined) {
      const categoryDoc = await resolveCategory(category);
      if (!categoryDoc) {
        return res.status(400).json({ message: "Invalid category" });
      }
      updates.category = categoryDoc._id;
      updates.categoryName = categoryDoc.name;
    }

    if (specs !== undefined && typeof specs === "object" && !Array.isArray(specs)) {
      updates.specs = specs;
    }

    if (Array.isArray(tags)) {
      updates.tags = tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
    }

    if (featured !== undefined) {
      updates.featured = Boolean(featured);
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate("category", "name slug");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      message: "Product updated successfully",
      product
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to update product." });
  }
});

// DELETE /api/products/:id (protected)
router.delete("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Unable to delete product." });
  }
});

module.exports = router;
