# 🏥 Medical Shop Billing System

**A Complete Full-Stack Project with Relational Database**

A professional medical shop billing system built with **Node.js**, **Express**, and **MySQL** demonstrating relational database concepts, CRUD operations, and transaction management.

---

## 🎓 Project Overview (For College Demonstration)

This project demonstrates:

- ✅ **Relational Database Design** (Primary Keys, Foreign Keys, Relationships)
- ✅ **SQL Queries** (SELECT, INSERT, UPDATE, DELETE, JOINs, Aggregations)
- ✅ **Database Normalization** (3NF)
- ✅ **Transaction Management** (ACID properties)
- ✅ **REST API Development** with Node.js & Express
- ✅ **Frontend Integration** with Vanilla JavaScript

---

## 📁 Project Structure

```
mdcn/
├── config/
│   └── database.js          # MySQL connection configuration
├── routes/
│   ├── medicines.js         # Medicine CRUD operations
│   ├── customers.js         # Customer CRUD operations
│   ├── bills.js             # Bill generation & management
│   └── reports.js           # Analytics & reports
├── database/
│   └── schema.sql           # Database schema with sample data
├── public/
│   ├── index.html           # Frontend interface
│   ├── styles.css           # Styling
│   └── app.js               # Frontend logic
├── server.js                # Main Express server
├── package.json             # Dependencies
└── .env                     # Database credentials
```

---

## 🗄️ Database Schema

### **Relational Structure:**

```
CUSTOMERS (1) ──< (M) BILLS (1) ──< (M) BILL_ITEMS (M) >── (1) MEDICINES
```

### **Tables:**

1. **medicines** - Stores medicine inventory
   - Primary Key: `medicine_id`
2. **customers** - Stores customer information
   - Primary Key: `customer_id`
3. **bills** - Stores bill/invoice headers
   - Primary Key: `bill_id`
   - Foreign Key: `customer_id` → `customers(customer_id)`
4. **bill_items** - Stores individual bill line items
   - Primary Key: `item_id`
   - Foreign Key: `bill_id` → `bills(bill_id)`
   - Foreign Key: `medicine_id` → `medicines(medicine_id)`

---

## 🚀 Setup Instructions

### **Prerequisites:**

- MySQL installed and running
- Node.js installed (v14 or higher)
- MySQL Workbench (for demonstration)

### **Step 1: Install Dependencies**

Open terminal in project folder:

```bash
cd "c:\Users\Amritansh Singh\Desktop\mdcn"
npm install
```

### **Step 2: Configure MySQL Connection**

1. Open **MySQL Workbench**
2. Connect to your local MySQL server
3. Note your MySQL credentials (username, password, port)

4. Edit the `.env` file in the project root:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=medical_shop_db
DB_PORT=3306
PORT=3000
```

**⚠️ IMPORTANT:** Replace `your_mysql_password_here` with your actual MySQL root password!

### **Step 3: Create Database & Tables**

**Option A: Using MySQL Workbench (Recommended for Professor Demo)**

1. Open **MySQL Workbench**
2. Connect to your local MySQL server
3. Click **File** → **Open SQL Script**
4. Navigate to: `c:\Users\Amritansh Singh\Desktop\mdcn\database\schema.sql`
5. Click **Execute** (⚡ lightning icon) or press `Ctrl+Shift+Enter`
6. Refresh the schemas panel - you should see `medical_shop_db`

**Option B: Using Command Line**

```bash
mysql -u root -p < database/schema.sql
```

### **Step 4: Start the Server**

```bash
npm start
```

You should see:

```
✅ Database connected successfully!
🚀 Server running on http://localhost:3000
```

### **Step 5: Open the Application**

Open your browser and go to: **http://localhost:3000/index.html**

---

## 🎓 How to Demonstrate to Your Professor

### **1. Show Database Schema in MySQL Workbench**

**Steps:**

1. Open MySQL Workbench
2. Connect to local server
3. Click on `medical_shop_db` database
4. Right-click on tables → **Select Rows** to show sample data

**Explain:**

- Primary Keys (Unique identifiers)
- Foreign Keys (Relationships)
- Data types and constraints
- Indexes for performance

### **2. Demonstrate SQL Queries**

Open a new SQL tab in MySQL Workbench and run these queries:

#### **Query 1: View All Medicines**

```sql
USE medical_shop_db;
SELECT * FROM medicines ORDER BY medicine_name;
```

#### **Query 2: View Complete Bill with Customer Info (JOIN)**

```sql
SELECT b.bill_id, c.customer_name, c.phone,
       b.bill_date, b.total_amount, b.payment_method
FROM bills b
JOIN customers c ON b.customer_id = c.customer_id;
```

#### **Query 3: Detailed Bill Items (3-Table JOIN)**

```sql
SELECT b.bill_id, c.customer_name, m.medicine_name,
       bi.quantity, bi.unit_price, bi.subtotal
FROM bills b
JOIN customers c ON b.customer_id = c.customer_id
JOIN bill_items bi ON b.bill_id = bi.bill_id
JOIN medicines m ON bi.medicine_id = m.medicine_id
WHERE b.bill_id = 1;
```

#### **Query 4: Sales Analytics (GROUP BY)**

```sql
SELECT m.medicine_name,
       SUM(bi.quantity) as total_sold,
       SUM(bi.subtotal) as revenue
FROM bill_items bi
JOIN medicines m ON bi.medicine_id = m.medicine_id
GROUP BY m.medicine_id, m.medicine_name
ORDER BY revenue DESC;
```

#### **Query 5: Low Stock Alert**

```sql
SELECT medicine_name, stock_quantity, category
FROM medicines
WHERE stock_quantity < 30
ORDER BY stock_quantity ASC;
```

#### **Query 6: Customer Purchase History**

```sql
SELECT c.customer_name,
       COUNT(b.bill_id) as total_purchases,
       SUM(b.total_amount) as total_spent
FROM customers c
LEFT JOIN bills b ON c.customer_id = b.customer_id
GROUP BY c.customer_id, c.customer_name
ORDER BY total_spent DESC;
```

### **3. Demonstrate CRUD Operations**

#### **INSERT - Add New Medicine**

```sql
INSERT INTO medicines (medicine_name, category, price, stock_quantity, manufacturer, expiry_date)
VALUES ('Ibuprofen 400mg', 'Painkiller', 85.00, 100, 'GSK', '2026-12-31');
```

#### **UPDATE - Modify Medicine Price**

```sql
UPDATE medicines
SET price = 95.00
WHERE medicine_name = 'Ibuprofen 400mg';
```

#### **DELETE - Remove Medicine**

```sql
DELETE FROM medicines
WHERE medicine_name = 'Ibuprofen 400mg';
```

### **4. Demonstrate the Web Application**

**Show these features:**

1. **Create New Bill** - Search customer, add medicines, generate bill
2. **Add Medicine** - Insert new inventory item
3. **View Reports** - Show sales summary, low stock alerts
4. **Bills History** - Display all transactions

### **5. Explain Relational Concepts**

**Key Points to Mention:**

✅ **Primary Keys**: Each table has unique identifier (medicine_id, customer_id, etc.)

✅ **Foreign Keys**:

- `bills.customer_id` references `customers.customer_id`
- `bill_items.bill_id` references `bills.bill_id`
- `bill_items.medicine_id` references `medicines.medicine_id`

✅ **Relationships**:

- One-to-Many: One customer can have many bills
- Many-to-Many: Bills and medicines (through bill_items junction table)

✅ **Referential Integrity**: CASCADE on delete for bills → bill_items

✅ **ACID Transactions**: Bill creation updates multiple tables atomically

✅ **Normalization**: Tables are in 3NF (no redundancy, no transitive dependencies)

---

## 📊 API Endpoints

### **Medicines**

- `GET /api/medicines` - Get all medicines
- `GET /api/medicines/:id` - Get medicine by ID
- `POST /api/medicines` - Add new medicine
- `PUT /api/medicines/:id` - Update medicine
- `DELETE /api/medicines/:id` - Delete medicine

### **Customers**

- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Add new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### **Bills**

- `GET /api/bills` - Get all bills
- `GET /api/bills/:id` - Get bill with items
- `POST /api/bills` - Create new bill (with transaction)
- `DELETE /api/bills/:id` - Delete bill

### **Reports**

- `GET /api/reports/sales-summary` - Total sales statistics
- `GET /api/reports/top-medicines` - Best selling medicines
- `GET /api/reports/low-stock` - Low stock alert
- `GET /api/reports/expiring-soon` - Medicines expiring soon

---

## 🔧 Troubleshooting

### **Database Connection Failed**

**Error:** `❌ Database connection failed`

**Solutions:**

1. Check MySQL is running:

   - Open MySQL Workbench and try to connect
   - Or check Windows Services for MySQL80

2. Verify credentials in `.env` file:

   - Username (usually `root`)
   - Password (your MySQL password)
   - Port (default `3306`)

3. Ensure database exists:
   ```sql
   SHOW DATABASES;
   ```
   Should show `medical_shop_db`

### **Port Already in Use**

**Error:** `Port 3000 already in use`

**Solution:** Change port in `.env`:

```env
PORT=3001
```

### **Cannot GET /index.html**

**Solution:** Make sure you access: `http://localhost:3000/index.html` (not just `localhost:3000`)

---

## 🎯 Key Features for Professor Demo

1. ✅ **Relational Database Design** - Show ER diagram and table relationships
2. ✅ **Complex SQL Queries** - JOINs, GROUP BY, Aggregations
3. ✅ **Transaction Management** - Bill creation atomicity
4. ✅ **Foreign Key Constraints** - Referential integrity
5. ✅ **CRUD Operations** - All operations via SQL and API
6. ✅ **Business Logic** - Stock management, invoice generation
7. ✅ **Reports & Analytics** - Sales reports, inventory alerts

---

## 📝 Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database Design**: Relational model with normalization

---

## 🎓 Learning Outcomes

This project demonstrates:

- Database design principles
- SQL query optimization
- REST API development
- Full-stack application architecture
- Transaction management
- Data integrity constraints
- Business logic implementation

---

## 📞 Support

If you encounter any issues during setup or demonstration, check:

1. MySQL is running
2. `.env` file has correct credentials
3. Database schema is created successfully
4. Node.js dependencies are installed

---

## 🎉 Ready to Present!

Your project is now ready to demonstrate. Show your professor:

1. **MySQL Workbench** - Database schema and SQL queries
2. **Web Application** - Full billing system in action
3. **Code Structure** - Clean, organized, well-commented code

**Good luck with your presentation! 🚀**
