
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { Package, ShoppingBag, RefreshCw } from "lucide-react";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/orders");

      setOrders(response.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  if (loading) {
    return <div style={pageStyle}>Loading your orders...</div>;
  }

  if (error) {
    return (
      <div style={pageStyle}>
        <h2>Unable to load orders</h2>
        <p>{error}</p>
        <button onClick={fetchOrders}>Try Again</button>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <div>
          <h1>My Orders</h1>
          <p>Track and manage your NEXCART AI purchases.</p>
        </div>

        <button onClick={fetchOrders} style={refreshStyle}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div style={emptyStyle}>
          <Package size={55} />
          <h2>No orders yet</h2>
          <p>Your orders will appear here after checkout.</p>
          <Link to="/shop" style={linkStyle}>
            <ShoppingBag size={17} /> Start Shopping
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order._id} style={cardStyle}>
            <div style={headerStyle}>
              <div>
                <h3>Order #{order._id.slice(-8)}</h3>
                <p>
                  {new Date(order.createdAt).toLocaleString("en-IN")}
                </p>
              </div>

              <span style={statusStyle}>
                {order.status}
              </span>
            </div>

            <p><strong>Customer:</strong> {order.customer?.name}</p>
            <p><strong>Payment:</strong> {order.paymentMethod}</p>
            <p><strong>Delivery:</strong> {order.customer?.address}</p>

            <h4>Products</h4>

            {order.products.map((item, index) => (
              <div key={index} style={productStyle}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </strong>
              </div>
            ))}

            <h3 style={{ textAlign: "right" }}>
              Total: ₹{order.total?.toLocaleString("en-IN")}
            </h3>
          </div>
        ))
      )}
    </div>
  );
}

const pageStyle = {
  maxWidth: "950px",
  margin: "40px auto",
  padding: "25px",
  color: "#242033"
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "15px"
};

const cardStyle = {
  background: "#fff",
  padding: "22px",
  marginTop: "22px",
  borderRadius: "14px",
  border: "1px solid #e8e5f0",
  boxShadow: "0 4px 15px rgba(0,0,0,0.05)"
};

const productStyle = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  padding: "10px 0",
  borderBottom: "1px solid #eee"
};

const statusStyle = {
  background: "#eee8ff",
  color: "#7545ee",
  padding: "7px 14px",
  borderRadius: "20px",
  fontSize: "13px"
};

const emptyStyle = {
  textAlign: "center",
  padding: "60px 20px"
};

const linkStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  background: "#7545ee",
  color: "white",
  padding: "12px 20px",
  borderRadius: "8px",
  textDecoration: "none"
};

const refreshStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "10px 15px",
  cursor: "pointer"
};

export default Orders;
