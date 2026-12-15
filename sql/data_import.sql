-- ============================================================================
-- E-Commerce Sales Analytics - Data Import Script (PostgreSQL)
-- Run from project root using psql:
--   psql -U postgres -d ecommerce_sales -f sql/database_schema.sql
--   psql -U postgres -d ecommerce_sales -f sql/data_import.sql
--
-- Note: \copy is a psql client meta-command that reads CSV files from the
-- client working directory without requiring superuser file permissions.
-- ============================================================================

-- Load tables in parent-to-child dependency order
\copy regions(region_id, region_name, regional_manager) FROM 'dataset/processed/regions.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

\copy customers(customer_id, customer_name, segment) FROM 'dataset/processed/customers.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

\copy products(product_key, product_id, category, sub_category, product_name) FROM 'dataset/processed/products.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

\copy orders(order_id, order_date, ship_date, ship_mode, customer_id, region_id, country, state, city, postal_code, is_returned) FROM 'dataset/processed/orders.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

\copy order_items(order_item_id, order_id, product_key, sales, quantity, discount, profit, unit_price, profit_margin) FROM 'dataset/processed/order_items.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

-- Post-import row count verification
SELECT 'regions'     AS table_name, COUNT(*) AS row_count FROM regions
UNION ALL
SELECT 'customers'   AS table_name, COUNT(*) AS row_count FROM customers
UNION ALL
SELECT 'products'    AS table_name, COUNT(*) AS row_count FROM products
UNION ALL
SELECT 'orders'      AS table_name, COUNT(*) AS row_count FROM orders
UNION ALL
SELECT 'order_items' AS table_name, COUNT(*) AS row_count FROM order_items;
