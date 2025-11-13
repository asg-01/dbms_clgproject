const express = require("express");
const router = express.Router();
const db = require("../config/database");

// Total sales summary
router.get("/sales-summary", async (req, res) => {
  try {
    const [summary] = await db.query(`
            SELECT 
                COUNT(*) as total_bills,
                SUM(total_amount) as total_revenue,
                AVG(total_amount) as average_bill_value,
                MAX(total_amount) as highest_bill
            FROM bills
        `);
    res.json({ success: true, data: summary[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Top selling medicines
router.get("/top-medicines", async (req, res) => {
  try {
    const [medicines] = await db.query(`
            SELECT 
                m.medicine_name,
                SUM(bi.quantity) as total_sold,
                SUM(bi.subtotal) as total_revenue
            FROM bill_items bi
            JOIN medicines m ON bi.medicine_id = m.medicine_id
            GROUP BY m.medicine_id, m.medicine_name
            ORDER BY total_sold DESC
            LIMIT 10
        `);
    res.json({ success: true, data: medicines });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Low stock alert
router.get("/low-stock", async (req, res) => {
  try {
    const threshold = req.query.threshold || 30;
    const [medicines] = await db.query(
      "SELECT * FROM medicines WHERE stock_quantity < ? ORDER BY stock_quantity ASC",
      [threshold]
    );
    res.json({ success: true, data: medicines });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Expiring medicines
router.get("/expiring-soon", async (req, res) => {
  try {
    const months = req.query.months || 6;
    const [medicines] = await db.query(
      `
            SELECT medicine_name, expiry_date, stock_quantity, category
            FROM medicines
            WHERE expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ? MONTH)
            ORDER BY expiry_date ASC
        `,
      [months]
    );
    res.json({ success: true, data: medicines });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Customer purchase history
router.get("/customer-history/:customerId", async (req, res) => {
  try {
    const [history] = await db.query(
      `
            SELECT 
                c.customer_name,
                c.phone,
                COUNT(b.bill_id) as total_purchases,
                SUM(b.total_amount) as total_spent,
                MAX(b.bill_date) as last_purchase
            FROM customers c
            LEFT JOIN bills b ON c.customer_id = b.customer_id
            WHERE c.customer_id = ?
            GROUP BY c.customer_id
        `,
      [req.params.customerId]
    );
    res.json({ success: true, data: history[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Daily sales report
router.get("/daily-sales", async (req, res) => {
  try {
    const [sales] = await db.query(`
            SELECT 
                DATE(bill_date) as sale_date,
                COUNT(*) as total_bills,
                SUM(total_amount) as daily_revenue
            FROM bills
            WHERE bill_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            GROUP BY DATE(bill_date)
            ORDER BY sale_date DESC
        `);
    res.json({ success: true, data: sales });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
