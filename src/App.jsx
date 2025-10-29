import React, { useState, useEffect } from "react";

// 🌐 Backend connection
const BACKEND_URL = "https://truthwoodmasters-backend.onrender.com";

// 🎨 Basic Theme
const THEME = {
  primary: "#000000",
  accent: "#ff7a00",
  bg: "#faf9f6",
  card: "#ffffff",
};

// 🧱 Component
export default function App() {
  const [tab, setTab] = useState("display");
  const [displayItems, setDisplayItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [sales, setSales] = useState([]);

  // Load initial data from backend
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/data`)
      .then((res) => res.json())
      .then((data) => {
        setDisplayItems(data.display || []);
        setOrders(data.orders || []);
        setSales(data.sales || []);
      })
      .catch((err) => console.error("Error loading data:", err));
  }, []);

  // Add new order
  const handleAddOrder = async (order) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });
      const data = await res.json();
      setOrders(data.orders);
    } catch (err) {
      console.error("Error saving order:", err);
    }
  };

  // Mark order as delivered → update sales
  const markDelivered = async (orderId) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/orders/deliver/${orderId}`, {
        method: "POST",
      });
      const data = await res.json();
      setOrders(data.orders);
      setSales(data.sales);
    } catch (err) {
      console.error("Error marking delivered:", err);
    }
  };

  // Add new display item
  const handleAddDisplay = async (item) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/display`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const data = await res.json();
      setDisplayItems(data.display);
    } catch (err) {
      console.error("Error saving display:", err);
    }
  };

  // Render tables
  return (
    <div style={{ fontFamily: "Arial", background: THEME.bg, minHeight: "100vh" }}>
      <header style={{ background: THEME.primary, color: "white", padding: "1rem" }}>
        <h1>Truth Wood Masters</h1>
        <nav>
          <button onClick={() => setTab("display")}>Display</button>
          <button onClick={() => setTab("orders")}>Orders</button>
          <button onClick={() => setTab("sales")}>Daily Sales</button>
        </nav>
      </header>

      <main style={{ padding: "2rem" }}>
        {tab === "display" && (
          <section>
            <h2>Display Inventory</h2>
            <button
              onClick={() =>
                handleAddDisplay({
                  name: "Round Table",
                  size: "Medium",
                  price: 5000,
                  status: "Available",
                  date: new Date().toLocaleDateString(),
                })
              }
            >
              ➕ Add Sample Display
            </button>
            <table border="1" cellPadding="5" style={{ marginTop: "1rem", width: "100%" }}>
              <thead>
                <tr>
                  <th>Date Added</th>
                  <th>Item</th>
                  <th>Size</th>
                  <th>Price</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {displayItems.map((d, i) => (
                  <tr key={i}>
                    <td>{d.date}</td>
                    <td>{d.name}</td>
                    <td>{d.size}</td>
                    <td>{d.price}</td>
                    <td>{d.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === "orders" && (
          <section>
            <h2>Orders</h2>
            <button
              onClick={() =>
                handleAddOrder({
                  customer: "John Doe",
                  item: "Round Table",
                  qty: 1,
                  price: 5000,
                  status: "Pending",
                  date: new Date().toLocaleDateString(),
                })
              }
            >
              ➕ Add Sample Order
            </button>
            <table border="1" cellPadding="5" style={{ marginTop: "1rem", width: "100%" }}>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o, i) => (
                  <tr key={i}>
                    <td>{o.customer}</td>
                    <td>{o.item}</td>
                    <td>{o.qty}</td>
                    <td>{o.price}</td>
                    <td>{o.status}</td>
                    <td>
                      {o.status !== "Delivered" && (
                        <button onClick={() => markDelivered(o.id)}>Mark Delivered</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === "sales" && (
          <section>
            <h2>Daily Sales</h2>
            <table border="1" cellPadding="5" style={{ marginTop: "1rem", width: "100%" }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Item</th>
                  <th>Price</th>
                  <th>Customer</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s, i) => (
                  <tr key={i}>
                    <td>{s.date}</td>
                    <td>{s.item}</td>
                    <td>{s.price}</td>
                    <td>{s.customer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}