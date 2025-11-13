const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET all customers
router.get("/", async (req, res) => {
  try {
    const [customers] = await db.query(
      "SELECT * FROM customers ORDER BY customer_name"
    );
    res.json({ success: true, data: customers });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET customer by ID
router.get("/:id", async (req, res) => {
  try {
    const [customer] = await db.query(
      "SELECT * FROM customers WHERE customer_id = ?",
      [req.params.id]
    );
    if (customer.length === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Customer not found" });
    }
    res.json({ success: true, data: customer[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// CREATE new customer
router.post("/", async (req, res) => {
  try {
    const { customer_name, phone, email, address } = req.body;

    const [result] = await db.query(
      "INSERT INTO customers (customer_name, phone, email, address) VALUES (?, ?, ?, ?)",
      [customer_name, phone, email, address]
    );

    res.status(201).json({
      success: true,
      message: "Customer added successfully",
      data: { customer_id: result.insertId },
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(400)
        .json({ success: false, error: "Phone number already exists" });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// UPDATE customer
router.put("/:id", async (req, res) => {
  try {
    const { customer_name, phone, email, address } = req.body;

    const [result] = await db.query(
      "UPDATE customers SET customer_name = ?, phone = ?, email = ?, address = ? WHERE customer_id = ?",
      [customer_name, phone, email, address, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Customer not found" });
    }

    res.json({ success: true, message: "Customer updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE customer
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM customers WHERE customer_id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Customer not found" });
    }

    res.json({ success: true, message: "Customer deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// SEARCH customers by phone
router.get("/search/phone/:phone", async (req, res) => {
  try {
    const [customers] = await db.query(
      "SELECT * FROM customers WHERE phone LIKE ?",
      [`%${req.params.phone}%`]
    );
    res.json({ success: true, data: customers });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
