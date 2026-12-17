
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Checkout() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("Cash on Delivery");
  const [loading, setLoading] = useState(false);

  const cart = JSON.parse(
    localStorage.getItem("nexcart_cart") || "[]"
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );

  const placeOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/api/orders", {
        name,
        email,
        phone,
        address,
        payment,
        products: cart
      });

      if (response.data.success) {
        localStorage.removeItem("nexcart_cart");

        alert("Order placed successfully!");
        navigate("/orders");
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to place order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: "700px",
      margin: "40px auto",
      padding: "30px",
      color: "#171725"
    }}>
      <h1>Checkout</h1>

      <h3>
        Order Total: ₹{total.toLocaleString("en-IN")}
      </h3>

      <form onSubmit={placeOrder}>
        <input
          required
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={fieldStyle}
        />

        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={fieldStyle}
        />

        <input
          required
          type="tel"
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          style={fieldStyle}
        />

        <textarea
          required
          placeholder="Delivery Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          style={fieldStyle}
        />

        <h3>Payment Method</h3>

        <select
          value={payment}
          onChange={(e) => setPayment(e.target.value)}
          style={fieldStyle}
        >
          <option>Cash on Delivery</option>
          <option>UPI (Demo)</option>
          <option>Card (Demo)</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "15px",
            background: "#7545ee",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          {loading ? "Placing Order..." : "Place Order"}
        </button>
      </form>
    </div>
  );
}

const fieldStyle = {
  width: "100%",
  padding: "13px",
  margin: "10px 0",
  border: "1px solid #ddd",
  borderRadius: "8px",
  boxSizing: "border-box"
};

export default Checkout;
