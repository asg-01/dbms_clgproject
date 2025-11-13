# Quick Start Guide

## 🚀 Quick Setup (3 Steps)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Configure Database

1. Open `.env` file
2. Set your MySQL password:

```
DB_PASSWORD=your_mysql_password
```

### Step 3: Create Database

Open MySQL Workbench:

1. Connect to localhost
2. Run: `database/schema.sql`
3. Execute the script

### Step 4: Start Server

```bash
npm start
```

### Step 5: Open Application

**http://localhost:3000/index.html**

---

## 📺 For Professor Demonstration

### Show in MySQL Workbench:

```sql
USE medical_shop_db;

-- Show all tables
SHOW TABLES;

-- View medicines
SELECT * FROM medicines;

-- View complete bill (JOIN example)
SELECT b.bill_id, c.customer_name, b.total_amount, b.bill_date
FROM bills b
JOIN customers c ON b.customer_id = c.customer_id;

-- View bill details (3-table JOIN)
SELECT b.bill_id, c.customer_name, m.medicine_name,
       bi.quantity, bi.unit_price, bi.subtotal
FROM bills b
JOIN customers c ON b.customer_id = c.customer_id
JOIN bill_items bi ON b.bill_id = bi.bill_id
JOIN medicines m ON bi.medicine_id = m.medicine_id;

-- Sales report (GROUP BY)
SELECT m.medicine_name, SUM(bi.quantity) as sold, SUM(bi.subtotal) as revenue
FROM bill_items bi
JOIN medicines m ON bi.medicine_id = m.medicine_id
GROUP BY m.medicine_id
ORDER BY revenue DESC;
```

---

## 🎯 Key Features to Demonstrate

1. ✅ **Database Schema** - Primary keys, foreign keys, relationships
2. ✅ **SQL Queries** - SELECT, JOIN, GROUP BY, aggregations
3. ✅ **CRUD Operations** - INSERT, UPDATE, DELETE
4. ✅ **Web Interface** - Create bills, manage inventory
5. ✅ **Reports** - Sales analytics, low stock alerts
6. ✅ **Transactions** - Atomic bill generation with stock updates

---

## 🔧 Common Issues

**MySQL not connecting?**

- Check MySQL service is running
- Verify password in `.env` file
- Ensure database exists: `SHOW DATABASES;`

**Port 3000 busy?**

- Change PORT in `.env` to 3001

**Frontend not loading?**

- Use full URL: `http://localhost:3000/index.html`

---

Good luck! 🎓
