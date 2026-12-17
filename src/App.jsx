
import { useState } from "react";
import { Link, Routes, Route } from "react-router-dom";

import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Sparkles,
  ArrowRight,
  Zap,
  ShieldCheck,
  TrendingUp,
  Gift
} from "lucide-react";

import Shop from "./pages/Shop.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Orders from "./pages/Orders.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

const features = [
  {
    icon: <Sparkles />,
    title: "Smart Discovery",
    text: "Discover products based on what you really need."
  },
  {
    icon: <TrendingUp />,
    title: "Budget Lab",
    text: "Find the smartest products within your budget."
  },
  {
    icon: <Zap />,
    title: "Product DNA",
    text: "Understand product features before you buy."
  },
  {
    icon: <Gift />,
    title: "Gift Intelligence",
    text: "Find thoughtful gifts for every occasion."
  }
];

function Home() {
  const [search, setSearch] = useState("");

  const exploreProducts = () => {
    window.location.href =
      `/shop?search=${encodeURIComponent(search)}`;
  };

  return (
    <div className="app">
      <nav className="navbar">
        <Link className="logo" to="/">
          NEXCART<span> AI</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/wishlist">Wishlist</Link>
          <a href="#features">Intelligence</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <Link to="/wishlist" aria-label="Wishlist">
            <Heart />
          </Link>

          <Link to="/cart" aria-label="Shopping Cart">
            <ShoppingBag />
          </Link>

          <Link to="/login" className="login-btn">
            <User size={17} /> Sign In
          </Link>

          <Link to="/register" className="login-btn">
            Sign Up
          </Link>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={15} />
              THE FUTURE OF SMART SHOPPING
            </div>

            <h1>
              Don't Just Shop.
              <br />
              <span>Discover Better.</span>
            </h1>

            <p>
              Meet your intelligent shopping companion.
              Find better products, smarter deals and
              perfect choices — powered by AI.
            </p>

            <div className="search-box">
              <Search />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") exploreProducts();
                }}
                placeholder="What are you looking for?"
              />

              <button onClick={exploreProducts}>
                Explore <ArrowRight size={17} />
              </button>
            </div>

            <div className="suggestions">
              <span>Try:</span>

              <button onClick={() => setSearch("Laptop")}>
                Laptop under ₹50K
              </button>

              <button onClick={() => setSearch("Headphones")}>
                Headphones
              </button>
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>

            <div className="ai-circle">
              <Sparkles size={65} />
              <span>NEX AI</span>
            </div>

            <div className="floating-card card-top">
              <Zap size={17} /> Smart Recommendations
            </div>

            <div className="floating-card card-bottom">
              <ShieldCheck size={18} /> Smarter Shopping
            </div>
          </div>
        </section>

        <section className="features" id="features">
          <div className="section-heading">
            <span>INTELLIGENCE THAT MATTERS</span>
            <h2>Shopping, Reimagined.</h2>
            <p>More than a store. A smarter way to discover.</p>
          </div>

          <div className="feature-grid">
            {features.map((feature, index) => (
              <article className="feature-card" key={index}>
                <div className="feature-icon">
                  {feature.icon}
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.text}</p>

                <ArrowRight className="feature-arrow" />
              </article>
            ))}
          </div>
        </section>

        <section className="cta" id="about">
          <Sparkles size={25} />

          <h2>Your next great discovery starts here.</h2>

          <p>
            Think smarter. Choose better. Shop with NEXCART AI.
          </p>

          <Link to="/shop">
            <button>
              Start Exploring <ArrowRight size={17} />
            </button>
          </Link>
        </section>
      </main>

      <footer>
        <Link className="logo" to="/">
          NEXCART<span> AI</span>
        </Link>

        <p>Beyond Shopping, Into Smart Discovery.</p>

        <span>© 2026 NEXCART AI. All rights reserved.</span>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/wishlist" element={<Wishlist />} />
    </Routes>
  );
}

export default App;
