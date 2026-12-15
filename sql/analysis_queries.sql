-- ============================================================================
-- E-Commerce Sales Analytics - 22 Analytical SQL Queries (PostgreSQL)
-- Schema: regions, customers, products, orders, order_items
-- Covers: Basic Aggregations, Multi-table Joins, Subqueries, CTEs, and
--         Window Functions (RANK, DENSE_RANK, LAG, SUM OVER, NTILE)
-- ============================================================================

-- ============================================================================
-- PART 1: BASIC SQL QUERIES (KPIs & Core Totals)
-- ============================================================================

-- Query 1: Total Revenue across all order items
SELECT
    ROUND(SUM(sales)::numeric, 2) AS total_revenue
FROM order_items;

-- Query 2: Total Unique Orders
SELECT
    COUNT(DISTINCT order_id) AS total_orders
FROM orders;

-- Query 3: Total Unique Customers
SELECT
    COUNT(DISTINCT customer_id) AS total_customers
FROM customers;

-- Query 4: Average Order Value (AOV)
SELECT
    ROUND((SUM(oi.sales) / COUNT(DISTINCT o.order_id))::numeric, 2) AS average_order_value
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id;

-- Query 5: Total Profit and Overall Profit Margin Percentage
SELECT
    ROUND(SUM(sales)::numeric, 2) AS total_revenue,
    ROUND(SUM(profit)::numeric, 2) AS total_profit,
    ROUND((SUM(profit) / NULLIF(SUM(sales), 0) * 100)::numeric, 2) AS profit_margin_pct
FROM order_items;

-- Query 6: Order Return Rate and Revenue Impact
SELECT
    COUNT(DISTINCT o.order_id) AS total_orders,
    COUNT(DISTINCT CASE WHEN o.is_returned THEN o.order_id END) AS returned_orders,
    ROUND((100.0 * COUNT(DISTINCT CASE WHEN o.is_returned THEN o.order_id END) / COUNT(DISTINCT o.order_id))::numeric, 2) AS return_rate_pct,
    ROUND(SUM(CASE WHEN o.is_returned THEN oi.sales ELSE 0 END)::numeric, 2) AS returned_revenue
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id;

-- ============================================================================
-- PART 2: INTERMEDIATE SQL QUERIES (Joins & Business Grouping)
-- ============================================================================

-- Query 7: Monthly Revenue, Profit, and Order Volume Trend
SELECT
    TO_CHAR(o.order_date, 'YYYY-MM') AS year_month,
    COUNT(DISTINCT o.order_id) AS order_count,
    SUM(oi.quantity) AS units_sold,
    ROUND(SUM(oi.sales)::numeric, 2) AS monthly_revenue,
    ROUND(SUM(oi.profit)::numeric, 2) AS monthly_profit,
    ROUND((SUM(oi.profit) / NULLIF(SUM(oi.sales), 0) * 100)::numeric, 2) AS profit_margin_pct
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY TO_CHAR(o.order_date, 'YYYY-MM')
ORDER BY year_month;

-- Query 8: Category-Wise Revenue, Profit, and Share
SELECT
    p.category,
    COUNT(DISTINCT oi.order_id) AS order_count,
    SUM(oi.quantity) AS total_units,
    ROUND(SUM(oi.sales)::numeric, 2) AS category_revenue,
    ROUND(SUM(oi.profit)::numeric, 2) AS category_profit,
    ROUND((SUM(oi.profit) / NULLIF(SUM(oi.sales), 0) * 100)::numeric, 2) AS profit_margin_pct
FROM order_items oi
JOIN products p ON oi.product_key = p.product_key
GROUP BY p.category
ORDER BY category_revenue DESC;

-- Query 9: Sub-Category Performance (Identifying Margin Leaders & Loss-Makers)
SELECT
    p.category,
    p.sub_category,
    SUM(oi.quantity) AS units_sold,
    ROUND(SUM(oi.sales)::numeric, 2) AS revenue,
    ROUND(SUM(oi.profit)::numeric, 2) AS net_profit,
    ROUND((SUM(oi.profit) / NULLIF(SUM(oi.sales), 0) * 100)::numeric, 2) AS profit_margin_pct
FROM order_items oi
JOIN products p ON oi.product_key = p.product_key
GROUP BY p.category, p.sub_category
ORDER BY net_profit DESC;

-- Query 10: Region-Wise Performance with Regional Managers
SELECT
    r.region_name,
    r.regional_manager,
    COUNT(DISTINCT o.order_id) AS total_orders,
    COUNT(DISTINCT o.customer_id) AS unique_customers,
    ROUND(SUM(oi.sales)::numeric, 2) AS regional_revenue,
    ROUND(SUM(oi.profit)::numeric, 2) AS regional_profit,
    ROUND((SUM(oi.profit) / NULLIF(SUM(oi.sales), 0) * 100)::numeric, 2) AS profit_margin_pct
FROM orders o
JOIN regions r ON o.region_id = r.region_id
JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY r.region_name, r.regional_manager
ORDER BY regional_revenue DESC;

-- Query 11: Top 10 Products by Total Revenue
SELECT
    p.product_name,
    p.category,
    p.sub_category,
    SUM(oi.quantity) AS units_sold,
    ROUND(SUM(oi.sales)::numeric, 2) AS total_revenue,
    ROUND(SUM(oi.profit)::numeric, 2) AS total_profit,
    ROUND((SUM(oi.profit) / NULLIF(SUM(oi.sales), 0) * 100)::numeric, 2) AS profit_margin_pct
FROM order_items oi
JOIN products p ON oi.product_key = p.product_key
GROUP BY p.product_name, p.category, p.sub_category
ORDER BY total_revenue DESC
LIMIT 10;

-- Query 12: Top 10 Loss-Making Products
SELECT
    p.product_name,
    p.category,
    p.sub_category,
    SUM(oi.quantity) AS units_sold,
    ROUND(SUM(oi.sales)::numeric, 2) AS total_revenue,
    ROUND(SUM(oi.profit)::numeric, 2) AS total_loss,
    ROUND(AVG(oi.discount * 100)::numeric, 2) AS avg_discount_pct
FROM order_items oi
JOIN products p ON oi.product_key = p.product_key
GROUP BY p.product_name, p.category, p.sub_category
HAVING SUM(oi.profit) < 0
ORDER BY total_loss ASC
LIMIT 10;

-- Query 13: Customer Purchase Frequency & Top 10 Customers by Revenue
SELECT
    c.customer_id,
    c.customer_name,
    c.segment,
    COUNT(DISTINCT o.order_id) AS order_frequency,
    SUM(oi.quantity) AS total_units,
    ROUND(SUM(oi.sales)::numeric, 2) AS lifetime_revenue,
    ROUND(SUM(oi.profit)::numeric, 2) AS lifetime_profit,
    ROUND((SUM(oi.sales) / COUNT(DISTINCT o.order_id))::numeric, 2) AS avg_order_value
FROM customers c
JOIN orders o ON c.customer_id = o.customer_id
JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY c.customer_id, c.customer_name, c.segment
ORDER BY lifetime_revenue DESC
LIMIT 10;

-- ============================================================================
-- PART 3: ADVANCED SQL QUERIES (CTEs, Subqueries & Window Functions)
-- ============================================================================

-- Query 14: Rank Top 5 Products by Revenue within Each Category (CTE + DENSE_RANK)
WITH product_category_sales AS (
    SELECT
        p.category,
        p.product_name,
        ROUND(SUM(oi.sales)::numeric, 2) AS total_revenue,
        ROUND(SUM(oi.profit)::numeric, 2) AS total_profit
    FROM order_items oi
    JOIN products p ON oi.product_key = p.product_key
    GROUP BY p.category, p.product_name
),
ranked_products AS (
    SELECT
        category,
        product_name,
        total_revenue,
        total_profit,
        DENSE_RANK() OVER (PARTITION BY category ORDER BY total_revenue DESC) AS category_rank
    FROM product_category_sales
)
SELECT *
FROM ranked_products
WHERE category_rank <= 5
ORDER BY category, category_rank;

-- Query 15: Running (Cumulative) Monthly Revenue and Profit (CTE + Window SUM)
WITH monthly_totals AS (
    SELECT
        TO_CHAR(o.order_date, 'YYYY-MM') AS year_month,
        ROUND(SUM(oi.sales)::numeric, 2) AS monthly_revenue,
        ROUND(SUM(oi.profit)::numeric, 2) AS monthly_profit
    FROM orders o
    JOIN order_items oi ON o.order_id = oi.order_id
    GROUP BY TO_CHAR(o.order_date, 'YYYY-MM')
)
SELECT
    year_month,
    monthly_revenue,
    SUM(monthly_revenue) OVER (ORDER BY year_month) AS running_total_revenue,
    monthly_profit,
    SUM(monthly_profit) OVER (ORDER BY year_month) AS running_total_profit
FROM monthly_totals
ORDER BY year_month;

-- Query 16: Month-over-Month (MoM) Revenue Growth Percentage (CTE + LAG)
WITH monthly_rev AS (
    SELECT
        TO_CHAR(o.order_date, 'YYYY-MM') AS year_month,
        ROUND(SUM(oi.sales)::numeric, 2) AS revenue
    FROM orders o
    JOIN order_items oi ON o.order_id = oi.order_id
    GROUP BY TO_CHAR(o.order_date, 'YYYY-MM')
)
SELECT
    year_month,
    revenue,
    LAG(revenue) OVER (ORDER BY year_month) AS prev_month_revenue,
    ROUND(((revenue - LAG(revenue) OVER (ORDER BY year_month))
           / NULLIF(LAG(revenue) OVER (ORDER BY year_month), 0) * 100)::numeric, 2) AS mom_growth_pct
FROM monthly_rev
ORDER BY year_month;

-- Query 17: Year-over-Year (YoY) Performance & Growth Rate (CTE + LAG)
WITH yearly_perf AS (
    SELECT
        EXTRACT(YEAR FROM o.order_date)::int AS order_year,
        COUNT(DISTINCT o.order_id) AS total_orders,
        COUNT(DISTINCT o.customer_id) AS active_customers,
        ROUND(SUM(oi.sales)::numeric, 2) AS annual_revenue,
        ROUND(SUM(oi.profit)::numeric, 2) AS annual_profit
    FROM orders o
    JOIN order_items oi ON o.order_id = oi.order_id
    GROUP BY EXTRACT(YEAR FROM o.order_date)::int
)
SELECT
    order_year,
    total_orders,
    active_customers,
    annual_revenue,
    LAG(annual_revenue) OVER (ORDER BY order_year) AS prev_year_revenue,
    ROUND(((annual_revenue - LAG(annual_revenue) OVER (ORDER BY order_year))
           / NULLIF(LAG(annual_revenue) OVER (ORDER BY order_year), 0) * 100)::numeric, 2) AS yoy_revenue_growth_pct,
    annual_profit,
    ROUND((annual_profit / NULLIF(annual_revenue, 0) * 100)::numeric, 2) AS profit_margin_pct
FROM yearly_perf
ORDER BY order_year;

-- Query 18: Customer Segmentation using Purchasing Metrics (CTE + NTILE + CASE)
WITH customer_metrics AS (
    SELECT
        c.customer_id,
        c.customer_name,
        c.segment,
        COUNT(DISTINCT o.order_id) AS order_count,
        ROUND(SUM(oi.sales)::numeric, 2) AS total_spend,
        ROUND(SUM(oi.profit)::numeric, 2) AS total_profit,
        MAX(o.order_date) AS last_order_date
    FROM customers c
    JOIN orders o ON c.customer_id = o.customer_id
    JOIN order_items oi ON o.order_id = oi.order_id
    GROUP BY c.customer_id, c.customer_name, c.segment
),
scored_customers AS (
    SELECT
        *,
        NTILE(4) OVER (ORDER BY total_spend DESC) AS spend_quartile
    FROM customer_metrics
)
SELECT
    CASE
        WHEN spend_quartile = 1 AND order_count >= 6 THEN 'VIP Champion'
        WHEN spend_quartile IN (1, 2) THEN 'High-Value Loyal'
        WHEN order_count >= 4 THEN 'Regular Repeat'
        ELSE 'Low-Frequency / Emerging'
    END AS customer_tier,
    COUNT(*) AS customer_count,
    ROUND(AVG(order_count)::numeric, 2) AS avg_orders,
    ROUND(SUM(total_spend)::numeric, 2) AS tier_revenue,
    ROUND(SUM(total_profit)::numeric, 2) AS tier_profit,
    ROUND(AVG(total_spend)::numeric, 2) AS avg_customer_ltv
FROM scored_customers
GROUP BY 1
ORDER BY tier_revenue DESC;

-- Query 19: Repeat Customer Analysis & Revenue Share (CTE + Aggregation)
WITH customer_orders AS (
    SELECT
        o.customer_id,
        COUNT(DISTINCT o.order_id) AS order_count,
        SUM(oi.sales) AS customer_revenue,
        SUM(oi.profit) AS customer_profit
    FROM orders o
    JOIN order_items oi ON o.order_id = oi.order_id
    GROUP BY o.customer_id
)
SELECT
    CASE WHEN order_count > 1 THEN 'Repeat Customer (2+ Orders)' ELSE 'One-Time Customer (1 Order)' END AS customer_type,
    COUNT(*) AS customer_count,
    ROUND((100.0 * COUNT(*) / SUM(COUNT(*)) OVER ())::numeric, 2) AS customer_pct,
    ROUND(SUM(customer_revenue)::numeric, 2) AS total_revenue,
    ROUND((SUM(customer_revenue) / SUM(SUM(customer_revenue)) OVER () * 100)::numeric, 2) AS revenue_share_pct,
    ROUND(SUM(customer_profit)::numeric, 2) AS total_profit
FROM customer_orders
GROUP BY 1
ORDER BY total_revenue DESC;

-- Query 20: State-Wise Revenue, Profit & Regional Contribution Share (Window SUM OVER PARTITION)
WITH state_perf AS (
    SELECT
        r.region_name,
        o.state,
        COUNT(DISTINCT o.order_id) AS order_count,
        ROUND(SUM(oi.sales)::numeric, 2) AS state_revenue,
        ROUND(SUM(oi.profit)::numeric, 2) AS state_profit
    FROM orders o
    JOIN regions r ON o.region_id = r.region_id
    JOIN order_items oi ON o.order_id = oi.order_id
    GROUP BY r.region_name, o.state
)
SELECT
    region_name,
    state,
    order_count,
    state_revenue,
    state_profit,
    ROUND((state_revenue / SUM(state_revenue) OVER (PARTITION BY region_name) * 100)::numeric, 2) AS pct_of_region_revenue,
    RANK() OVER (PARTITION BY region_name ORDER BY state_revenue DESC) AS regional_rank
FROM state_perf
ORDER BY state_revenue DESC
LIMIT 15;

-- Query 21: Discount Band Impact on Profitability & Loss Rate
WITH discount_bands AS (
    SELECT
        CASE
            WHEN discount = 0 THEN 'No Discount (0%)'
            WHEN discount <= 0.15 THEN 'Low (1%-15%)'
            WHEN discount <= 0.30 THEN 'Medium (16%-30%)'
            ELSE 'High (>30%)'
        END AS discount_band,
        sales,
        profit,
        discount
    FROM order_items
)
SELECT
    discount_band,
    COUNT(*) AS line_items,
    ROUND(AVG(discount * 100)::numeric, 2) AS avg_discount_pct,
    ROUND(SUM(sales)::numeric, 2) AS total_revenue,
    ROUND(SUM(profit)::numeric, 2) AS total_profit,
    ROUND((SUM(profit) / NULLIF(SUM(sales), 0) * 100)::numeric, 2) AS profit_margin_pct,
    SUM(CASE WHEN profit < 0 THEN 1 ELSE 0 END) AS loss_making_lines,
    ROUND((100.0 * SUM(CASE WHEN profit < 0 THEN 1 ELSE 0 END) / COUNT(*))::numeric, 2) AS loss_rate_pct
FROM discount_bands
GROUP BY discount_band
ORDER BY avg_discount_pct;

-- Query 22: High-Revenue Customers Generating Net Losses (Subquery / CTE Filtering)
SELECT
    c.customer_id,
    c.customer_name,
    c.segment,
    COUNT(DISTINCT o.order_id) AS total_orders,
    ROUND(SUM(oi.sales)::numeric, 2) AS total_revenue,
    ROUND(SUM(oi.profit)::numeric, 2) AS net_profit,
    ROUND(AVG(oi.discount * 100)::numeric, 2) AS avg_discount_pct
FROM customers c
JOIN orders o ON c.customer_id = o.customer_id
JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY c.customer_id, c.customer_name, c.segment
HAVING SUM(oi.sales) > (
    SELECT AVG(cust_rev)
    FROM (
        SELECT SUM(oi2.sales) AS cust_rev
        FROM orders o2
        JOIN order_items oi2 ON o2.order_id = oi2.order_id
        GROUP BY o2.customer_id
    ) sub
)
AND SUM(oi.profit) < 0
ORDER BY net_profit ASC;
