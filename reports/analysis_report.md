# Comprehensive Technical Analysis Report

**Project:** E-Commerce Sales Analytics Dashboard  
**Dataset:** Sample Superstore (US Retail / E-Commerce Orders, 2015–2018)  
**Author:** Data Analytics Portfolio Project  

---

## 1. Executive Summary
An end-to-end analytics pipeline was built to evaluate 4 years of e-commerce sales performance (`2015-01-03` to `2018-12-30`). Across **5,009 unique orders** and **793 customers**, the company generated **\$2,296,919.49** in revenue and **\$286,409.08** in net profit (**12.47% profit margin**, **\$458.56 Average Order Value**). While top-line sales grew **+51.5%** over four years and customer repeat rate reached **98.49%**, profitability is severely constrained by unguarded discounting (>30% discounts cause a **97.77% loss rate** and **-\$125,006.78** in losses) and negative margins in **Tables (-\$17,725.48)**, **Bookcases (-\$3,472.56)**, and four high-discount states (**TX, OH, PA, IL**).

---

## 2. Data Engineering & Cleaning Summary (`notebooks/data_cleaning.ipynb`)
1. **Multi-Table Extraction:** Raw `dataset/raw/superstore.csv` (10,800 rows) contained three concatenated sheets (`Orders`: 9,994 rows; `People`: 4 regional managers; `Returns`: 800 return lines). All three were programmatically separated without losing or corrupting records.
2. **Deduplication:** Identified and removed **1 exact duplicate order line** (`Order ID = US-2015-150119`, `Row ID 3407`), yielding **9,993** unique line items.
3. **Missing Values & Formatting:** Imputed **11 missing `Postal Code` records** for `Burlington, Vermont` with `'05401'` and zero-padded all 4-digit East Coast ZIP codes to 5-character strings (`zfill(5)`).
4. **Type Enforcement & Validation:** Parsed `Order Date` and `Ship Date` to `datetime64`, verified `0` rows with `Ship Date < Order Date`, `0` rows with `Sales <= 0` or `Quantity <= 0`, and `0` rows where `Profit > Sales`.
5. **Feature Engineering:** Added `Order Year`, `Order Month`, `Order Year-Month`, `Order Quarter`, `Shipping Days`, `Unit Price`, `Estimated Cost`, `Gross Sales`, `Profit Margin %`, `Discount Band`, `Regional Manager`, and `Is Returned`.
6. **Normalized Export:** Generated `superstore_cleaned.csv` plus 5 relational CSVs (`regions.csv`, `customers.csv`, `products.csv`, `orders.csv`, `order_items.csv`). Noticeably, 32 raw `Product ID` values appeared with multiple `Product Name` strings in the source catalog, so a surrogate `product_key` (`1..1,894`) was engineered to enforce strict 3NF primary-key integrity.

---

## 3. SQL Architecture & Verification (`sql/`)
- **Schema (`sql/database_schema.sql`):** 5 normalized tables (`regions`, `customers`, `products`, `orders`, `order_items`) with primary keys, foreign keys, `CHECK` constraints, and 7 analytical indexes.
- **Import (`sql/data_import.sql`):** Bulk `\copy` script for PostgreSQL.
- **Queries (`sql/analysis_queries.sql`):** 22 verified queries spanning Basic KPIs, Multi-table Joins, Subqueries, CTEs, and Window Functions (`DENSE_RANK`, `RANK`, `LAG`, `SUM() OVER`, `NTILE`).
- **Automated Verification (`sql/verify_sql.py`):** Executed all 22 queries against SQLite (`PRAGMA foreign_keys = ON`) with **22/22 passing** and exact KPI reconciliation against Python EDA.

---

## 4. Exploratory Data Analysis Key Metrics (`notebooks/eda_analysis.ipynb`)

| Dimension | Segment / Group | Revenue (\$) | Profit (\$) | Profit Margin |
| :--- | :--- | ---: | ---: | ---: |
| **Overall** | **All Transactions (2015–2018)** | **2,296,919.49** | **286,409.08** | **12.47%** |
| **Category** | Technology | 836,154.03 | 145,454.95 | 17.40% |
| | Office Supplies | 719,047.03 | 122,490.80 | 17.04% |
| | Furniture | 741,718.42 | 18,463.33 | 2.49% |
| **Region** | West (Anna Andreadi) | 725,457.82 | 108,418.45 | 14.94% |
| | East (Chuck Magee) | 678,499.87 | 91,534.84 | 13.49% |
| | South (Cassandra Brandow) | 391,721.90 | 46,749.43 | 11.93% |
| | Central (Kelly Williams) | 501,239.89 | 39,706.36 | 7.92% |
| **Segment** | Consumer | 1,161,401.34 | 134,119.21 | 11.55% |
| | Corporate | 706,146.37 | 91,979.13 | 13.03% |
| | Home Office | 429,371.78 | 60,310.74 | 14.05% |

---

## 5. Visualizations Generated
All 10 publication-grade Seaborn/Matplotlib charts are saved in `screenshots/`:
- `eda_01_overall_sales.png` — Annual Revenue vs. Profit & Segment Performance
- `eda_02_monthly_trends.png` — 48-Month Trajectory & Calendar Seasonality
- `eda_03_category_performance.png` — Category Revenue, Profit & Margin %
- `eda_04_subcategory_performance.png` — 17 Sub-Categories Revenue & Net Profit/Loss
- `eda_05_top10_products_revenue.png` — Top 10 Products by Revenue (highlighting loss-makers)
- `eda_06_top10_products_quantity.png` — Top 10 Products by Units Sold
- `eda_07_regional_performance.png` — Regional Managers & Top 10 States
- `eda_08_customer_behavior.png` — Order Frequency Histogram & Top 10 Customers
- `eda_09_profit_and_loss.png` — Sales vs. Profit Scatter & Top 10 Unprofitable SKUs
- `eda_10_discount_vs_profitability.png` — Discount Rate Profit Curve & Margin Boxplot
