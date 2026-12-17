
const express = require("express");
const router = express.Router();

const Order = require("../models/Order.js/index.js");
const Product = require("../models/Product");

// POST: Place a new order
router.post("/", async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      payment,
      products
    } = req.body;

    // Validate customer details
    if (!name || !email || !phone || !address) {
      return res.status(400).json({
        message: "Please enter all customer details."
      });
    }

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty."
      });
    }

    const orderProducts = [];
    let total = 0;

    // Validate products and stock
    for (const item of products) {
      const productId = item._id || item.id;
      const quantity = Number(item.quantity || 1);

      if (!productId || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          message: "Invalid product or quantity."
        });
      }

      const dbProduct = await Product.findById(productId);

      if (!dbProduct) {
        return res.status(404).json({
          message: "Product not found."
        });
      }

      if (dbProduct.stock < quantity) {
        return res.status(400).json({
          message: `${dbProduct.name} is out of stock or has insufficient stock.`
        });
      }

      orderProducts.push({
        product: dbProduct._id,
        name: dbProduct.name,
        price: dbProduct.price,
        quantity: quantity,
        image: dbProduct.image
      });

      total += dbProduct.price * quantity;
    }

    // Reduce product stock
    for (const item of orderProducts) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          stock: { $gte: item.quantity }
        },
        {
          $inc: { stock: -item.quantity }
        },
        { new: true }
      );

      if (!updatedProduct) {
        return res.status(409).json({
          message: "Stock changed. Please refresh your cart and try again."
        });
      }
    }

    // Save order in MongoDB
    const order = await Order.create({
      customer: {
        name,
        email,
        phone,
        address
      },
      products: orderProducts,
      total,
      paymentMethod: payment || "Cash on Delivery"
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order
    });

  } catch (error) {
    console.error("Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to place order.",
      error: error.message
    });
  }
});

// GET: Fetch all orders
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: orders.length,
      orders
    });

  } catch (error) {
    console.error("Fetch Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
      error: error.message
    });
  }
});

// GET: Fetch one order by ID
router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    return res.json({
      success: true,
      order
    });

  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch order.",
      error: error.message
    });
  }
});

module.exports = router;
