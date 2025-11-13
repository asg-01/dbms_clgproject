-- ============================================
-- MEDICAL SHOP BILLING SYSTEM DATABASE SCHEMA
-- ============================================
-- This demonstrates key relational database concepts:
-- 1. Primary Keys (Unique identifiers)
-- 2. Foreign Keys (Relationships between tables)
-- 3. One-to-Many relationships
-- 4. Data integrity and constraints
-- ============================================

-- Drop and recreate database
DROP DATABASE IF EXISTS medical_shop_db;
CREATE DATABASE medical_shop_db;
USE medical_shop_db;

-- ============================================
-- TABLE 1: MEDICINES
-- ============================================
-- Stores all medicine information
CREATE TABLE medicines
(
    medicine_id INT PRIMARY KEY AUTO_INCREMENT,
    medicine_name VARCHAR
(100) NOT NULL,
    price DECIMAL
(10, 2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_price CHECK
(price > 0),
    CONSTRAINT check_stock CHECK
(stock_quantity >= 0)
);

-- ============================================
-- TABLE 2: CUSTOMERS
-- ============================================
-- Stores customer information
CREATE TABLE customers
(
    customer_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_name VARCHAR
(100) NOT NULL,
    phone VARCHAR
(15) NOT NULL UNIQUE,
    email VARCHAR
(100),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE 3: BILLS (INVOICE HEADER)
-- ============================================
-- Stores bill/invoice header information
-- FOREIGN KEY: customer_id references customers table
CREATE TABLE bills
(
    bill_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    bill_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL
(10, 2) NOT NULL DEFAULT 0,
    payment_method ENUM
('Cash', 'Card', 'UPI') DEFAULT 'Cash',
    FOREIGN KEY
(customer_id) REFERENCES customers
(customer_id)
        ON
DELETE CASCADE
        ON
UPDATE CASCADE
);

-- ============================================
-- TABLE 4: BILL_ITEMS (INVOICE DETAILS)
-- ============================================
-- Stores individual items in each bill
-- FOREIGN KEYS: bill_id references bills table
--               medicine_id references medicines table
-- This creates a MANY-TO-MANY relationship between bills and medicines
CREATE TABLE bill_items
(
    item_id INT PRIMARY KEY AUTO_INCREMENT,
    bill_id INT NOT NULL,
    medicine_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL
(10, 2) NOT NULL,
    subtotal DECIMAL
(10, 2) NOT NULL,
    FOREIGN KEY
(bill_id) REFERENCES bills
(bill_id)
        ON
DELETE CASCADE
        ON
UPDATE CASCADE,
    FOREIGN KEY (medicine_id) REFERENCES medicines(medicine_id)
ON
DELETE RESTRICT
        ON
UPDATE CASCADE,
    CONSTRAINT check_quantity CHECK
(quantity > 0)
);

-- ============================================
-- INDEXES FOR BETTER QUERY PERFORMANCE
-- ============================================
CREATE INDEX idx_medicine_name ON medicines(medicine_name);
CREATE INDEX idx_customer_phone ON customers(phone);
CREATE INDEX idx_bill_date ON bills(bill_date);
CREATE INDEX idx_bill_customer ON bills(customer_id);

-- ============================================
-- INSERT SAMPLE DATA FOR DEMONSTRATION
-- ============================================

-- Sample Medicines
INSERT INTO medicines
    (medicine_name, price, stock_quantity)
VALUES
    ('Paracetamol 500mg', 50.00, 100),
    ('Amoxicillin 250mg', 120.00, 50),
    ('Cetirizine 10mg', 80.00, 75),
    ('Omeprazole 20mg', 150.00, 60),
    ('Cough Syrup', 95.00, 40),
    ('Vitamin C Tablets', 200.00, 80),
    ('Insulin Injection', 850.00, 25),
    ('Aspirin 75mg', 65.00, 90);

-- Sample Customers
INSERT INTO customers
    (customer_name, phone, email, address)
VALUES
    ('Rajesh Kumar', '9876543210', 'rajesh@email.com', '123 MG Road, Delhi'),
    ('Priya Sharma', '9876543211', 'priya@email.com', '456 Park Street, Mumbai'),
    ('Amit Patel', '9876543212', 'amit@email.com', '789 Brigade Road, Bangalore
'),
    ('Sneha Singh', '9876543213', 'sneha@email.com', '321 Lake View, Pune'),
    ('Walk-in Customer', '0000000000', NULL, NULL);

-- Sample Bills
INSERT INTO bills
    (customer_id, total_amount, payment_method)
VALUES
    (1, 270.00, 'Cash'),
    (2, 200.00, 'UPI'),
    (3, 150.00, 'Card');

-- Sample Bill Items (showing items purchased in each bill)
-- Bill 1 items
INSERT INTO bill_items
    (bill_id, medicine_id, quantity, unit_price, subtotal)
VALUES
    (1, 1, 2, 50.00, 100.00),
    (1, 3, 1, 80.00, 80.00),
    (1, 5, 1, 95.00, 95.00);

-- Bill 2 items
INSERT INTO bill_items
    (bill_id, medicine_id, quantity, unit_price, subtotal)
VALUES
    (2, 6, 1, 200.00, 200.00);

-- Bill 3 items
INSERT INTO bill_items
    (bill_id, medicine_id, quantity, unit_price, subtotal)
VALUES
    (3, 4, 1, 150.00, 150.00);

-- ============================================
-- USEFUL QUERIES FOR DEMONSTRATION
-- ============================================

-- Query 1: View all medicines with stock levels
-- SELECT * FROM medicines ORDER BY medicine_name;

-- Query 2: View complete bill details with customer info
-- SELECT b.bill_id, c.customer_name, c.phone, b.bill_date, b.total_amount, b.payment_method
-- FROM bills b
-- JOIN customers c ON b.customer_id = c.customer_id;

-- Query 3: View detailed bill items (JOIN 3 tables)
-- SELECT b.bill_id, c.customer_name, m.medicine_name, bi.quantity, 
--        bi.unit_price, bi.subtotal
-- FROM bills b
-- JOIN customers c ON b.customer_id = c.customer_id
-- JOIN bill_items bi ON b.bill_id = bi.bill_id
-- JOIN medicines m ON bi.medicine_id = m.medicine_id;

-- Query 4: Total sales by medicine
-- SELECT m.medicine_name, SUM(bi.quantity) as total_sold, SUM(bi.subtotal) as revenue
-- FROM bill_items bi
-- JOIN medicines m ON bi.medicine_id = m.medicine_id
-- GROUP BY m.medicine_id, m.medicine_name
-- ORDER BY revenue DESC;

-- Query 5: Low stock alert (stock < 30)
-- SELECT medicine_name, stock_quantity, category
-- FROM medicines
-- WHERE stock_quantity < 30
-- ORDER BY stock_quantity ASC;

-- Query 6: Find medicines expiring in next 6 months
-- SELECT medicine_name, expiry_date, stock_quantity
-- FROM medicines
-- WHERE expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 6 MONTH)
-- ORDER BY expiry_date;

-- Query 7: Customer purchase history
-- SELECT c.customer_name, COUNT(b.bill_id) as total_bills, 
--        SUM(b.total_amount) as total_spent
-- FROM customers c
-- LEFT JOIN bills b ON c.customer_id = b.customer_id
-- GROUP BY c.customer_id, c.customer_name
-- ORDER BY total_spent DESC;

-- ============================================
-- END OF SCHEMA
-- ============================================
