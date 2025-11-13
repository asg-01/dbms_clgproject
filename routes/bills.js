const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET all bills with customer info
router.get("/", async (req, res) => {
  try {
    const [bills] = await db.query(`
            SELECT b.bill_id, b.bill_date, b.total_amount, b.payment_method,
                   c.customer_id, c.customer_name, c.phone
            FROM bills b
            JOIN customers c ON b.customer_id = c.customer_id
            ORDER BY b.bill_date DESC
        `);
    res.json({ success: true, data: bills });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET bill by ID with all items
router.get("/:id", async (req, res) => {
  try {
    // Get bill header
    const [billHeader] = await db.query(
      `
            SELECT b.*, c.customer_name, c.phone, c.email, c.address
            FROM bills b
            JOIN customers c ON b.customer_id = c.customer_id
            WHERE b.bill_id = ?
        `,
      [req.params.id]
    );

    if (billHeader.length === 0) {
      return res.status(404).json({ success: false, error: "Bill not found" });
    }

    // Get bill items
    const [billItems] = await db.query(
      `
            SELECT bi.*, m.medicine_name, m.category
            FROM bill_items bi
            JOIN medicines m ON bi.medicine_id = m.medicine_id
            WHERE bi.bill_id = ?
        `,
      [req.params.id]
    );

    res.json({
      success: true,
      data: {
        ...billHeader[0],
        items: billItems,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// CREATE new bill with items (Transaction)
router.post("/", async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const { customer_id, payment_method, items } = req.body;

    // Validate items
    if (!items || items.length === 0) {
      throw new Error("Bill must have at least one item");
    }

    // Calculate total
    let total_amount = 0;
    for (const item of items) {
      total_amount += item.quantity * item.unit_price;
    }

    // Insert bill
    const [billResult] = await connection.query(
      "INSERT INTO bills (customer_id, total_amount, payment_method) VALUES (?, ?, ?)",
      [customer_id, total_amount, payment_method]
    );

    const bill_id = billResult.insertId;

    // Insert bill items and update stock
    for (const item of items) {
      const subtotal = item.quantity * item.unit_price;

      // Insert bill item
      await connection.query(
        "INSERT INTO bill_items (bill_id, medicine_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)",
        [bill_id, item.medicine_id, item.quantity, item.unit_price, subtotal]
      );

      // Update medicine stock
      await connection.query(
        "UPDATE medicines SET stock_quantity = stock_quantity - ? WHERE medicine_id = ?",
        [item.quantity, item.medicine_id]
      );
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: "Bill created successfully",
      data: { bill_id, total_amount },
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, error: error.message });
  } finally {
    connection.release();
  }
});

// DELETE bill (will cascade delete items)
router.delete("/:id", async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Get bill items to restore stock
    const [items] = await connection.query(
      "SELECT medicine_id, quantity FROM bill_items WHERE bill_id = ?",
      [req.params.id]
    );

    // Restore stock for each item
    for (const item of items) {
      await connection.query(
        "UPDATE medicines SET stock_quantity = stock_quantity + ? WHERE medicine_id = ?",
        [item.quantity, item.medicine_id]
      );
    }

    // Delete bill (will cascade delete items)
    const [result] = await connection.query(
      "DELETE FROM bills WHERE bill_id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      throw new Error("Bill not found");
    }

    await connection.commit();

    res.json({ success: true, message: "Bill deleted successfully" });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, error: error.message });
  } finally {
    connection.release();
  }
});

module.exports = router;
