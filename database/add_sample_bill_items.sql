-- Add sample bill items to existing bills
USE medical_shop_db;

-- First, let's clear any existing bill_items to avoid duplicates
DELETE FROM bill_items;

-- Now insert sample bill items for bills #1, #2, #3
INSERT INTO bill_items
    (bill_id, medicine_id, quantity, unit_price, subtotal)
VALUES
    -- Bill #1 (Rajesh Kumar) - 3 items
    (1, 1, 2, 50.00, 100.00),
    -- 2x Paracetamol
    (1, 3, 1, 80.00, 80.00),
    -- 1x Cetirizine
    (1, 5, 1, 95.00, 95.00),
    -- 1x Cough Syrup

    -- Bill #2 (Priya Sharma) - 1 item
    (2, 6, 1, 200.00, 200.00),
    -- 1x Vitamin C

    -- Bill #3 (Amit Patel) - 1 item
    (3, 4, 1, 150.00, 150.00);
-- 1x Omeprazole

SELECT 'Sample bill items inserted successfully!' as Message;
