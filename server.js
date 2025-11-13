const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Import routes
const medicineRoutes = require("./routes/medicines");
const customerRoutes = require("./routes/customers");
const billRoutes = require("./routes/bills");
const reportRoutes = require("./routes/reports");

// Use routes
app.use("/api/medicines", medicineRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/reports", reportRoutes);

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "🏥 Medical Shop Billing System API",
    version: "1.0.0",
    endpoints: {
      medicines: "/api/medicines",
      customers: "/api/customers",
      bills: "/api/bills",
      reports: "/api/reports",
    },
  });
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res
    .status(500)
    .json({ error: "Internal server error", message: err.message });
});

// Start server
app.listen(PORT, () => {
  console.log("===========================================");
  console.log("🏥 Medical Shop Billing System");
  console.log("===========================================");
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📄 Frontend: http://localhost:${PORT}/index.html`);
  console.log(`🔌 API Base: http://localhost:${PORT}/api`);
  console.log("===========================================");
});

module.exports = app;
