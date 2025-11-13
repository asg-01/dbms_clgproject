const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET all medicines
router.get("/", async (req, res) => {
  try {
    const [medicines] = await db.query(
      "SELECT * FROM medicines ORDER BY medicine_name"
    );
    res.json({ success: true, data: medicines });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET medicine by ID
router.get("/:id", async (req, res) => {
  try {
    const [medicine] = await db.query(
      "SELECT * FROM medicines WHERE medicine_id = ?",
      [req.params.id]
    );
    if (medicine.length === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Medicine not found" });
    }
    res.json({ success: true, data: medicine[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// CREATE new medicine
router.post("/", async (req, res) => {
  try {
    const { medicine_name, price, stock_quantity } = req.body;

    const [result] = await db.query(
      "INSERT INTO medicines (medicine_name, price, stock_quantity) VALUES (?, ?, ?)",
      [medicine_name, price, stock_quantity]
    );

    res.status(201).json({
      success: true,
      message: "Medicine added successfully",
      data: { medicine_id: result.insertId },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// UPDATE medicine
router.put("/:id", async (req, res) => {
  try {
    const { medicine_name, price, stock_quantity } = req.body;

    const [result] = await db.query(
      "UPDATE medicines SET medicine_name = ?, price = ?, stock_quantity = ? WHERE medicine_id = ?",
      [medicine_name, price, stock_quantity, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Medicine not found" });
    }

    res.json({ success: true, message: "Medicine updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE medicine
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM medicines WHERE medicine_id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Medicine not found" });
    }

    res.json({ success: true, message: "Medicine deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// SEARCH medicines by name
router.get("/search/:name", async (req, res) => {
  try {
    const [medicines] = await db.query(
      "SELECT * FROM medicines WHERE medicine_name LIKE ? ORDER BY medicine_name",
      [`%${req.params.name}%`]
    );
    res.json({ success: true, data: medicines });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
