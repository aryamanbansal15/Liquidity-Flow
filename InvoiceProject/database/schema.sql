-- ========================================================
-- 1. DATABASE SETUP & SAFETY
-- ========================================================
-- DROP DATABASE IF EXISTS invoice_financing;
-- CREATE DATABASE invoice_financing;
-- USE invoice_financing;

-- SET SQL_SAFE_UPDATES = 0;
-- SET FOREIGN_KEY_CHECKS = 0;

-- ========================================================
-- 2. TABLES
-- ========================================================

-- CREATE TABLE Supplier (
--     supplier_id INT PRIMARY KEY AUTO_INCREMENT,
--     name VARCHAR(100) NOT NULL,
--     email VARCHAR(100) UNIQUE NOT NULL,
--     password VARCHAR(255) DEFAULT 'supplier123',
--     bank_account VARCHAR(50) NOT NULL,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- CREATE TABLE Buyer (
--     buyer_id INT PRIMARY KEY AUTO_INCREMENT,
--     company_name VARCHAR(150) NOT NULL,
--     email VARCHAR(100) UNIQUE NOT NULL,
--     password VARCHAR(255) DEFAULT 'buyer123',
--     credit_rating VARCHAR(10),
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- CREATE TABLE Financier (
--     financier_id INT PRIMARY KEY AUTO_INCREMENT,
--     organization_name VARCHAR(150) NOT NULL,
--     email VARCHAR(100) UNIQUE NOT NULL,
--     password VARCHAR(255) DEFAULT 'bank123',
--     financier_type VARCHAR(50),
--     capital_limit DECIMAL(12,2) NOT NULL,
--     available_capital DECIMAL(12,2) NOT NULL,
--     approval_status ENUM('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- CREATE TABLE Admin (
--     admin_id INT PRIMARY KEY AUTO_INCREMENT,
--     name VARCHAR(100) NOT NULL,
--     email VARCHAR(100) UNIQUE NOT NULL,
--     password VARCHAR(255) NOT NULL,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- CREATE TABLE Invoice (
--     invoice_id INT PRIMARY KEY AUTO_INCREMENT,
--     invoice_number VARCHAR(50) UNIQUE NOT NULL,
--     invoice_date DATE NOT NULL,
--     due_date DATE NOT NULL,
--     invoice_amount DECIMAL(12,2) NOT NULL CHECK (invoice_amount > 0),
--     status ENUM('PENDING_VERIFICATION','OPEN_BID','FINANCED','SETTLED','REJECTED') DEFAULT 'PENDING_VERIFICATION',
--     verification_remark VARCHAR(255) DEFAULT NULL,
--     supplier_id INT,
--     buyer_id INT,
--     FOREIGN KEY (supplier_id) REFERENCES Supplier(supplier_id),
--     FOREIGN KEY (buyer_id) REFERENCES Buyer(buyer_id)
-- );

-- CREATE TABLE Bid (
--     bid_id INT PRIMARY KEY AUTO_INCREMENT,
--     discount_rate DECIMAL(5,2) CHECK (discount_rate BETWEEN 0 AND 50),
--     offered_amount DECIMAL(12,2) NOT NULL,
--     bid_status ENUM('PENDING','ACCEPTED','REJECTED','WITHDRAWN') DEFAULT 'PENDING',
--     bid_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     invoice_id INT,
--     financier_id INT,
--     is_winner BOOLEAN DEFAULT FALSE,
--     FOREIGN KEY (invoice_id) REFERENCES Invoice(invoice_id),
--     FOREIGN KEY (financier_id) REFERENCES Financier(financier_id)
-- );

-- CREATE TABLE Financing_Deal (
--     deal_id INT PRIMARY KEY AUTO_INCREMENT,
--     financed_amount DECIMAL(12,2) NOT NULL,
--     discount_rate DECIMAL(5,2),
--     deal_date DATE,
--     bid_id INT UNIQUE,
--     invoice_id INT UNIQUE,
--     financier_id INT,
--     supplier_id INT,
--     FOREIGN KEY (bid_id) REFERENCES Bid(bid_id),
--     FOREIGN KEY (invoice_id) REFERENCES Invoice(invoice_id),
--     FOREIGN KEY (financier_id) REFERENCES Financier(financier_id),
--     FOREIGN KEY (supplier_id) REFERENCES Supplier(supplier_id)
-- );

-- CREATE TABLE Settlement (
--     settlement_id INT PRIMARY KEY AUTO_INCREMENT,
--     settlement_amount DECIMAL(12,2) NOT NULL,
--     due_date DATE,
--     payment_date DATE,
--     settlement_status ENUM('PENDING','PAID','LATE') DEFAULT 'PENDING',
--     deal_id INT UNIQUE,
--     financier_id INT,
--     buyer_id INT,
--     FOREIGN KEY (deal_id) REFERENCES Financing_Deal(deal_id),
--     FOREIGN KEY (financier_id) REFERENCES Financier(financier_id),
--     FOREIGN KEY (buyer_id) REFERENCES Buyer(buyer_id)
-- );

-- ========================================================
-- 3. LOGIC (Triggers & Stored Procedures) — UNCHANGED
-- ========================================================

-- DELIMITER $$

-- Trigger: Automatically calculate Bid Amount and protect from Double Financing
-- CREATE TRIGGER trg_bid_logic
-- BEFORE INSERT ON Bid
-- FOR EACH ROW
-- BEGIN
--     DECLARE v_inv_amt DECIMAL(12,2);
--     DECLARE v_status VARCHAR(30);

--     SELECT invoice_amount, status INTO v_inv_amt, v_status
--     FROM Invoice WHERE invoice_id = NEW.invoice_id;

--     IF v_status = 'FINANCED' THEN
--         SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invoice already financed';
--     END IF;

--     SET NEW.offered_amount = v_inv_amt * (1 - (NEW.discount_rate / 100));
-- END$$

-- Procedure: Accept Bid, create Deal, and generate Buyer Debt (Settlement) — UNCHANGED
-- CREATE PROCEDURE accept_bid(IN p_bid_id INT)
-- BEGIN
--     DECLARE v_inv_id INT;
--     DECLARE v_fin_id INT;
--     DECLARE v_sup_id INT;
--     DECLARE v_buy_id INT;
--     DECLARE v_amt DECIMAL(12,2);
--     DECLARE v_disc DECIMAL(5,2);
--     DECLARE v_due DATE;

--     SELECT invoice_id, financier_id, offered_amount, discount_rate
--     INTO v_inv_id, v_fin_id, v_amt, v_disc
--     FROM Bid WHERE bid_id = p_bid_id;

--     IF EXISTS (SELECT 1 FROM Financing_Deal WHERE invoice_id = v_inv_id) THEN
--         SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: Deal already exists.';
--     END IF;

--     SELECT buyer_id, due_date INTO v_buy_id, v_due FROM Invoice WHERE invoice_id = v_inv_id;
--     SELECT supplier_id INTO v_sup_id FROM Invoice WHERE invoice_id = v_inv_id;

--     UPDATE Bid SET bid_status = 'ACCEPTED', is_winner = TRUE WHERE bid_id = p_bid_id;
--     UPDATE Invoice SET status = 'FINANCED' WHERE invoice_id = v_inv_id;

--     INSERT INTO Financing_Deal(financed_amount, discount_rate, deal_date, bid_id, invoice_id, financier_id, supplier_id)
--     VALUES (v_amt, v_disc, CURDATE(), p_bid_id, v_inv_id, v_fin_id, v_sup_id);

--     INSERT INTO Settlement(settlement_amount, due_date, settlement_status, deal_id, financier_id, buyer_id)
--     SELECT invoice_amount, due_date, 'PENDING', LAST_INSERT_ID(), v_fin_id, v_buy_id
--     FROM Invoice WHERE invoice_id = v_inv_id;

--     UPDATE Financier SET available_capital = available_capital - v_amt WHERE financier_id = v_fin_id;
-- END$$

-- DELIMITER ;

-- ========================================================
-- 4. SEED DATA
-- ========================================================

-- INSERT INTO Admin (name, email, password) VALUES
-- ('System Admin', 'admin@liquidityflow.com', 'admin123');

-- INSERT INTO Supplier (name, email, password, bank_account) VALUES
-- ('ABC Traders', 'abc@traders.com', 'supplier123', 'BANK12345'),
-- ('Global Supplies', 'global@supplies.com', 'supplier123', 'BANK67890');

-- INSERT INTO Buyer (company_name, email, password, credit_rating) VALUES
-- ('MegaMart Pvt Ltd', 'contact@megamart.com', 'buyer123', 'A+'),
-- ('RetailCorp Ltd', 'info@retailcorp.com', 'buyer123', 'B');

-- INSERT INTO Financier (organization_name, email, password, financier_type, capital_limit, available_capital, approval_status) VALUES
-- ('FinCorp Capital', 'bank@fincorp.com', 'bank123', 'BANK', 1000000, 1000000, 'APPROVED');

-- One normal invoice and one "Late" invoice for testing (now with PENDING_VERIFICATION status)
-- INSERT INTO Invoice (invoice_number, invoice_date, due_date, invoice_amount, status, supplier_id, buyer_id) VALUES
-- ('INV-1001', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 100000, 'OPEN_BID', 1, 1),
-- ('INV-LATE', '2024-01-01', '2024-02-01', 50000, 'OPEN_BID', 2, 1);

-- SET FOREIGN_KEY_CHECKS = 1;