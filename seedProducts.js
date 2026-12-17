const mongoose = require("mongoose");
require("dotenv").config();

const Category = require("./models/Category");
const Product = require("./models/Product");
const sampleCategories = [
  {
    name: "Mobiles",
    slug: "mobiles",
    description: "5G flagship and value smartphones with pro-grade cameras.",
    icon: "Smartphone"
  },
  {
    name: "Laptops",
    slug: "laptops",
    description: "Ultrabooks, creator workstations, and productivity laptops.",
    icon: "Laptop"
  },
  {
    name: "Audio",
    slug: "audio",
    description: "Noise-cancelling headphones, studio earbuds, and smart speakers.",
    icon: "Headphones"
  },
  {
    name: "Wearables",
    slug: "wearables",
    description: "Smartwatches and fitness trackers for health and productivity.",
    icon: "Watch"
  },
  {
    name: "Accessories",
    slug: "accessories",
    description: "Ergonomic keyboards, mice, GaN chargers, and USB-C hubs.",
    icon: "Keyboard"
  },
  {
    name: "Smart Home",
    slug: "smart-home",
    description: "Intelligent home hubs, mesh Wi-Fi, and ambient lighting.",
    icon: "Home"
  }
];

const sampleProducts = [
  {
    name: "Apple iPhone 15 (128GB)",
    slug: "apple-iphone-15-128gb",
    brand: "Apple",
    categorySlug: "mobiles",
    price: 59999,
    originalPrice: 69900,
    description:
      "Dynamic Island, 48MP Main camera with 2x Telephoto, A16 Bionic chip, and USB-C connectivity in a durable color-infused glass design.",
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600",
    rating: 4.8,
    numReviews: 412,
    stock: 28,
    featured: true,
    soldCount: 185,
    tags: ["flagship", "camera", "5g", "ios", "gift-worthy"],
    specs: {
      Display: "6.1-inch Super Retina XDR OLED",
      Processor: "A16 Bionic 6-core",
      Storage: "128GB",
      Camera: "48MP + 12MP Dual System",
      Battery: "Up to 20 hrs video playback",
      Connectivity: "5G, Wi-Fi 6, USB-C"
    }
  },
  {
    name: "Samsung Galaxy S24 5G (256GB)",
    slug: "samsung-galaxy-s24-5g-256gb",
    brand: "Samsung",
    categorySlug: "mobiles",
    price: 64999,
    originalPrice: 79999,
    description:
      "Compact Galaxy AI flagship with Circle to Search, Live Translate, 120Hz Dynamic AMOLED 2X display, and triple pro camera array.",
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600",
    rating: 4.7,
    numReviews: 295,
    stock: 22,
    featured: true,
    soldCount: 142,
    tags: ["ai-phone", "amoled", "5g", "android", "flagship"],
    specs: {
      Display: "6.2-inch FHD+ Dynamic AMOLED 2X (120Hz)",
      Processor: "Exynos 2400 / Snapdragon 8 Gen 3",
      RAM: "8GB",
      Storage: "256GB",
      Camera: "50MP + 12MP + 10MP (3x Optical)",
      Battery: "4000 mAh with 25W Fast Charging"
    }
  },
  {
    name: "OnePlus 12R 5G (16GB / 256GB)",
    slug: "oneplus-12r-5g-256gb",
    brand: "OnePlus",
    categorySlug: "mobiles",
    price: 39999,
    originalPrice: 45999,
    description:
      "Performance powerhouse featuring Snapdragon 8 Gen 2, 5500mAh battery with 100W SUPERVOOC charging, and 120Hz ProXDR LTPO display.",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600",
    rating: 4.6,
    numReviews: 340,
    stock: 35,
    featured: false,
    soldCount: 210,
    tags: ["value", "fast-charging", "gaming", "5g"],
    specs: {
      Display: "6.78-inch 1.5K LTPO4 AMOLED (120Hz)",
      Processor: "Snapdragon 8 Gen 2",
      RAM: "16GB LPDDR5X",
      Storage: "256GB UFS 3.1",
      Battery: "5500 mAh + 100W SUPERVOOC"
    }
  },
  {
    name: "Apple MacBook Air 13 M3 (8GB / 256GB)",
    slug: "apple-macbook-air-13-m3",
    brand: "Apple",
    categorySlug: "laptops",
    price: 89999,
    originalPrice: 114900,
    description:
      "Supercharged by the M3 chip with 18-hour battery life, silent fanless aluminum chassis, Liquid Retina display, and MagSafe 3 charging.",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600",
    rating: 4.9,
    numReviews: 520,
    stock: 15,
    featured: true,
    soldCount: 164,
    tags: ["ultrabook", "creator", "long-battery", "macos"],
    specs: {
      Display: "13.6-inch Liquid Retina (500 nits)",
      Processor: "Apple M3 8-core CPU / 8-core GPU",
      RAM: "8GB Unified Memory",
      Storage: "256GB SSD",
      Battery: "Up to 18 hours",
      Weight: "1.24 kg"
    }
  },
  {
    name: "ASUS Vivobook 16X Creator Laptop",
    slug: "asus-vivobook-16x-creator",
    brand: "ASUS",
    categorySlug: "laptops",
    price: 48999,
    originalPrice: 62990,
    description:
      "High-value 16-inch productivity and coding laptop powered by Intel Core i5 13th Gen, 16GB RAM, and 512GB NVMe SSD under ₹50K.",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600",
    rating: 4.5,
    numReviews: 189,
    stock: 20,
    featured: true,
    soldCount: 198,
    tags: ["budget-laptop", "coding", "student", "value", "under-50k"],
    specs: {
      Display: "16-inch FHD+ 16:10 Anti-Glare",
      Processor: "Intel Core i5-13420H",
      RAM: "16GB DDR4",
      Storage: "512GB PCIe 4.0 NVMe SSD",
      Weight: "1.8 kg"
    }
  },
  {
    name: "Dell XPS 13 Plus OLED Ultrabook",
    slug: "dell-xps-13-plus-oled",
    brand: "Dell",
    categorySlug: "laptops",
    price: 118999,
    originalPrice: 139990,
    description:
      "Futuristic edge-to-edge 3.5K OLED touch laptop with CNC-machined aluminum body, 16GB LPDDR5 RAM, and 1TB SSD for AI engineers.",
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600",
    rating: 4.7,
    numReviews: 112,
    stock: 9,
    featured: false,
    soldCount: 67,
    tags: ["premium", "oled", "windows", "ai-workstation"],
    specs: {
      Display: "13.4-inch 3.5K OLED Touch",
      Processor: "Intel Core Ultra 7",
      RAM: "16GB LPDDR5",
      Storage: "1TB NVMe SSD",
      Weight: "1.23 kg"
    }
  },
  {
    name: "Sony WH-1000XM5 Wireless Headphones",
    slug: "sony-wh-1000xm5-wireless-headphones",
    brand: "Sony",
    categorySlug: "audio",
    price: 24990,
    originalPrice: 34990,
    description:
      "Industry-leading Active Noise Cancellation with 8 microphones, crystal-clear call quality, multipoint Bluetooth, and 30-hour battery.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
    rating: 4.8,
    numReviews: 615,
    stock: 30,
    featured: true,
    soldCount: 274,
    tags: ["anc", "headphones", "travel", "audiophile", "gift-worthy"],
    specs: {
      Driver: "30mm Precision Carbon Fiber",
      ANC: "Dual Processor V1 + QN1",
      Battery: "30 hrs (ANC On) / Quick Charge 3 min = 3 hrs",
      Connectivity: "Bluetooth 5.2, Multipoint, LDAC",
      Weight: "250 g"
    }
  },
  {
    name: "Sony WH-CH720N Wireless Headphones",
    slug: "sony-wh-ch720n-wireless-headphones",
    brand: "Sony",
    categorySlug: "audio",
    price: 7999,
    originalPrice: 14990,
    description:
      "Lightweight everyday ANC wireless headphones with Sony V1 noise-cancelling processor, 35-hour battery, and multipoint pairing.",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600",
    rating: 4.6,
    numReviews: 430,
    stock: 42,
    featured: false,
    soldCount: 318,
    tags: ["value", "headphones", "anc", "budget-audio", "student"],
    specs: {
      Driver: "30mm Dynamic",
      ANC: "Integrated Processor V1",
      Battery: "Up to 35 hours",
      Connectivity: "Bluetooth 5.2 + 3.5mm Aux",
      Weight: "192 g"
    }
  },
  {
    name: "Apple AirPods Pro (2nd Gen USB-C)",
    slug: "apple-airpods-pro-2nd-gen",
    brand: "Apple",
    categorySlug: "audio",
    price: 19999,
    originalPrice: 24900,
    description:
      "Adaptive Audio, 2x Active Noise Cancellation, Personalized Spatial Audio, and MagSafe USB-C charging case with Precision Finding.",
    image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=600",
    rating: 4.8,
    numReviews: 490,
    stock: 33,
    featured: true,
    soldCount: 256,
    tags: ["earbuds", "anc", "apple", "gift-worthy"],
    specs: {
      Chip: "Apple H2",
      Resistance: "IP54 Dust & Sweat Resistant",
      Battery: "6 hrs earbuds / 30 hrs with case",
      Charging: "USB-C + MagSafe + Qi"
    }
  },
  {
    name: "Amazfit GTR 4 AMOLED Smart Watch",
    slug: "amazfit-gtr-4-amoled-smartwatch",
    brand: "Amazfit",
    categorySlug: "wearables",
    price: 12999,
    originalPrice: 16999,
    description:
      "1.43-inch HD AMOLED smartwatch with dual-band GPS, Bluetooth calling, 150+ sports modes, and 14-day battery life.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
    rating: 4.5,
    numReviews: 260,
    stock: 27,
    featured: true,
    soldCount: 155,
    tags: ["fitness", "smartwatch", "gift-worthy", "long-battery"],
    specs: {
      Display: "1.43-inch AMOLED (466x466)",
      GPS: "Dual-band 6-satellite positioning",
      Battery: "Up to 14 days",
      WaterResistance: "5 ATM"
    }
  },
  {
    name: "Noise ColorFit Pro 5 Smart Watch",
    slug: "noise-colorfit-pro-5-smartwatch",
    brand: "Noise",
    categorySlug: "wearables",
    price: 3999,
    originalPrice: 6999,
    description:
      "Sleek AMOLED smartwatch under ₹5,000 featuring SOS emergency alert, Bluetooth calling, SpO2 tracking, and customizable watch faces.",
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600",
    rating: 4.4,
    numReviews: 380,
    stock: 50,
    featured: false,
    soldCount: 289,
    tags: ["budget", "smartwatch", "fitness", "value"],
    specs: {
      Display: "1.85-inch AMOLED",
      Calling: "Tru Sync Bluetooth 5.3 Calling",
      Battery: "Up to 7 days",
      WaterResistance: "IP68"
    }
  },
  {
    name: "Logitech MX Master 3S Wireless Mouse",
    slug: "logitech-mx-master-3s-mouse",
    brand: "Logitech",
    categorySlug: "accessories",
    price: 8495,
    originalPrice: 10995,
    description:
      "8000 DPI quiet-click ergonomic mouse with MagSpeed electromagnetic scroll wheel and multi-device Flow across 3 computers.",
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600",
    rating: 4.9,
    numReviews: 310,
    stock: 24,
    featured: false,
    soldCount: 175,
    tags: ["ergonomic", "productivity", "coding", "wireless"],
    specs: {
      Sensor: "8000 DPI Darkfield (tracks on glass)",
      Scroll: "MagSpeed Electromagnetic (1000 lines/sec)",
      Battery: "Up to 70 days (USB-C rechargeable)",
      Connectivity: "Bluetooth + Logi Bolt Receiver"
    }
  },
  {
    name: "Keychron K2 V2 Mechanical Keyboard",
    slug: "keychron-k2-v2-mechanical-keyboard",
    brand: "Keychron",
    categorySlug: "accessories",
    price: 7499,
    originalPrice: 9499,
    description:
      "Compact 75% wireless mechanical keyboard for Mac and Windows with hot-swappable Gateron switches and 4000mAh battery.",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600",
    rating: 4.7,
    numReviews: 215,
    stock: 19,
    featured: false,
    soldCount: 132,
    tags: ["mechanical", "coding", "desk-setup", "gift-worthy"],
    specs: {
      Layout: "75% (84 Keys)",
      Switches: "Gateron G Pro Brown Tactile",
      Compatibility: "macOS & Windows",
      Battery: "4000 mAh (USB-C + Bluetooth 5.1)"
    }
  },
  {
    name: "Philips Hue Smart Ambient Light Strip",
    slug: "philips-hue-smart-ambient-light",
    brand: "Philips",
    categorySlug: "smart-home",
    price: 5499,
    originalPrice: 7499,
    description:
      "16 million colors Bluetooth & Zigbee smart LED strip compatible with Alexa, Google Home, and Apple HomeKit for futuristic desk lighting.",
    image: "https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=600",
    rating: 4.6,
    numReviews: 148,
    stock: 31,
    featured: false,
    soldCount: 118,
    tags: ["smart-home", "rgb", "desk-setup", "gift-worthy"],
    specs: {
      Length: "2 Meters (Extendable up to 10m)",
      Brightness: "1600 Lumens",
      Control: "Bluetooth, Zigbee, Alexa, Google Assistant",
      Lifespan: "25,000 hours"
    }
  }
];

async function seedDatabase() {
  const categoryMap = new Map();

  for (const cat of sampleCategories) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true, runValidators: true }
    );
    categoryMap.set(cat.slug, doc);
  }

  for (const item of sampleProducts) {
    const categoryDoc = categoryMap.get(item.categorySlug);
    if (!categoryDoc) continue;

    const { categorySlug, ...rest } = item;
    await Product.findOneAndUpdate(
      { slug: item.slug },
      {
        $set: {
          ...rest,
          category: categoryDoc._id,
          categoryName: categoryDoc.name
        }
      },
      { upsert: true, new: true, runValidators: true }
    );
  }

  return {
    categoriesCount: sampleCategories.length,
    productsCount: sampleProducts.length
  };
}

if (require.main === module) {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(async () => {
      console.log("MongoDB connected for seeding...");
      const result = await seedDatabase();
      console.log(
        `Seeded ${result.categoriesCount} categories and ${result.productsCount} products successfully!`
      );
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seeding failed:", err.message);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
