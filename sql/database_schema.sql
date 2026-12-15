-- ============================================================================
-- E-Commerce Sales Analytics Database Schema (PostgreSQL)
-- Dataset: Sample Superstore (Cleaned US Orders, 2015-2018)
-- Normalized Relational Schema (3NF) with 5 Core Tables
-- ============================================================================

-- Drop tables in reverse dependency order for clean re-creation
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS regions CASCADE;

-- 1. Regions Dimension Table
CREATE TABLE regions (
    region_id        INTEGER PRIMARY KEY,
    region_name      VARCHAR(50) NOT NULL UNIQUE,
    regional_manager VARCHAR(100) NOT NULL
);

-- 2. Customers Dimension Table
CREATE TABLE customers (
    customer_id   VARCHAR(20) PRIMARY KEY,
    customer_name VARCHAR(150) NOT NULL,
    segment       VARCHAR(50) NOT NULL CHECK (segment IN ('Consumer', 'Corporate', 'Home Office'))
);

-- 3. Products Dimension Table
-- Note: Surrogate product_key is used because 32 raw Product IDs appear with
-- slightly different Product Names in the source Superstore catalog.
CREATE TABLE products (
    product_key  INTEGER PRIMARY KEY,
    product_id   VARCHAR(30) NOT NULL,
    category     VARCHAR(50) NOT NULL,
    sub_category VARCHAR(50) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    CONSTRAINT uq_product_id_name UNIQUE (product_id, product_name)
);

-- 4. Orders Header Table
CREATE TABLE orders (
    order_id    VARCHAR(30) PRIMARY KEY,
    order_date  DATE NOT NULL,
    ship_date   DATE NOT NULL,
    ship_mode   VARCHAR(50) NOT NULL,
    customer_id VARCHAR(20) NOT NULL REFERENCES customers(customer_id),
    region_id   INTEGER NOT NULL REFERENCES regions(region_id),
    country     VARCHAR(50) NOT NULL DEFAULT 'United States',
    state       VARCHAR(100) NOT NULL,
    city        VARCHAR(100) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    is_returned BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_ship_after_order CHECK (ship_date >= order_date)
);

-- 5. Order Items Fact Table
CREATE TABLE order_items (
    order_item_id INTEGER PRIMARY KEY,
    order_id      VARCHAR(30) NOT NULL REFERENCES orders(order_id),
    product_key   INTEGER NOT NULL REFERENCES products(product_key),
    sales         NUMERIC(12, 4) NOT NULL CHECK (sales >= 0),
    quantity      INTEGER NOT NULL CHECK (quantity > 0),
    discount      NUMERIC(5, 4) NOT NULL CHECK (discount >= 0 AND discount <= 1),
    profit        NUMERIC(12, 4) NOT NULL,
    unit_price    NUMERIC(12, 4) NOT NULL,
    profit_margin NUMERIC(10, 6) NOT NULL
);

-- Indexes for analytical query performance
CREATE INDEX idx_orders_order_date  ON orders(order_date);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_region_id   ON orders(region_id);
CREATE INDEX idx_orders_state       ON orders(state);
CREATE INDEX idx_order_items_order  ON order_items(order_id);
CREATE INDEX idx_order_items_prod   ON order_items(product_key);
CREATE INDEX idx_products_cat_sub   ON products(category, sub_category);
