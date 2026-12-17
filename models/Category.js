const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 60
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300
    },
    icon: {
      type: String,
      default: "Tag",
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);
