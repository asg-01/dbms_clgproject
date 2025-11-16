DROP DATABASE IF EXISTS medical_shop_db;
CREATE DATABASE medical_shop_db;
USE medical_shop_db;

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

INSERT INTO customers
    (customer_name, phone, email, address)
VALUES
    ('Rajesh Kumar', '9876543210', 'rajesh@email.com', '123 MG Road, Delhi'),
    ('Priya Sharma', '9876543211', 'priya@email.com', '456 Park Street, Mumbai'),
    ('Amit Patel', '9876543212', 'amit@email.com', '789 Brigade Road, Bangalore'),
    ('Sneha Singh', '9876543213', 'sneha@email.com', '321 Lake View, Pune'),
    ('Walk-in Customer', '0000000000', NULL, NULL);

INSERT INTO bills
    (customer_id, total_amount, payment_method)
VALUES
    (1, 270.00, 'Cash'),
    (2, 200.00, 'UPI'),
    (3, 150.00, 'Card');

INSERT INTO bill_items
    (bill_id, medicine_id, quantity, unit_price, subtotal)
VALUES
    (1, 1, 2, 50.00, 100.00),
    (1, 3, 1, 80.00, 80.00),
    (1, 5, 1, 95.00, 95.00),
    (2, 6, 1, 200.00, 200.00),
    (3, 4, 1, 150.00, 150.00);
