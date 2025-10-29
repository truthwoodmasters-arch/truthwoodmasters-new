import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- In-memory data storage (for now; later you can connect Sheets or DB)
let display = [
  { id: 1, name: "Round Table", size: "Medium", price: 5000, status: "Available", date: "10/28/2025" },
];

let orders = [
  { id: 1, customer: "John Doe", item: "Round Table", qty: 1, price: 5000, status: "Pending", date: "10/28/2025" },
];

let sales = [];

// --- Default route
app.get("/", (req, res) => {
  res.send("✅ Truth Wood Masters backend is running!");
});

// --- Get all data
app.get("/api/data", (req, res) => {
  res.json({ display, orders, sales });
});

// --- Add new Display item
app.post("/api/display", (req, res) => {
  const { name, size, price, status } = req.body;
  const newItem = {
    id: display.length + 1,
    name,
    size,
    price,
    status: status || "Available",
    date: new Date().toLocaleDateString(),
  };
  display.push(newItem);
  res.json({ display });
});

// --- Add new Order
app.post("/api/orders", (req, res) => {
  const { customer, item, qty, price, status } = req.body;
  const newOrder = {
    id: orders.length + 1,
    customer,
    item,
    qty,
    price,
    status: status || "Pending",
    date: new Date().toLocaleDateString(),
  };
  orders.push(newOrder);
  res.json({ orders });
});

// --- Mark an Order as Delivered
app.post("/api/orders/deliver/:id", (req, res) => {
  const orderId = parseInt(req.params.id);
  const order = orders.find((o) => o.id === orderId);

  if (!order) return res.status(404).json({ error: "Order not found" });

  order.status = "Delivered";

  const sale = {
    date: new Date().toLocaleDateString(),
    item: order.item,
    price: order.price,
    customer: order.customer,
  };
  sales.push(sale);

  // Update display if matching item exists
  const displayItem = display.find((d) => d.name === order.item);
  if (displayItem) displayItem.status = "Sold";

  res.json({ orders, sales });
});

// --- Start server
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));