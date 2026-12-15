# E-Commerce Sales Analytics Dashboard

An end-to-end **Data Analytics & Business Intelligence** solution analyzing 4 years of U.S. e-commerce order transactions (`2015–2018`). Designed to showcase production-grade skills in **Python (Pandas, NumPy, Matplotlib, Seaborn)**, **SQL (PostgreSQL / SQLite schema design, CTEs, Window Functions)**, **Power BI (Star Schema & DAX)**, and a **full-stack React + Node.js companion dashboard**.

---

## Executive KPI Snapshot (Verified Across Python, SQL & API)

| KPI Metric | Value |
| :--- | ---: |
| **Total Revenue** | **\$2,296,919.49** |
| **Total Net Profit** | **\$286,409.08** |
| **Blended Profit Margin** | **12.47%** |
| **Total Unique Orders** | **5,009** |
| **Total Units Sold** | **37,871** |
| **Unique Customers** | **793** |
| **Average Order Value (AOV)** | **\$458.56** |
| **Repeat Customer Rate** | **98.49%** (781 / 793) |
| **Order Return Rate** | **5.91%** (296 orders) |

---

## 1. Business Problem & Objectives
An e-commerce retailer experienced strong top-line revenue growth (+51.5% over four years) yet inconsistent bottom-line profitability across categories, states, and customer accounts. Stakeholders needed a unified analytics pipeline to answer:
- Which **categories, sub-categories, and SKUs** drive profit vs. generate hidden losses?
- How strongly does **discounting** erode profit margins?
- Which **regions and states** outperform or underperform under each Regional Manager?
- How do **monthly/seasonal trends** and **customer repeat behavior** shape revenue?
- Who are our **most valuable vs. unprofitable high-spend customers**?

---

## 2. Dataset Source & Licensing
- **Dataset:** Sample Superstore Sales Dataset (`dataset/raw/superstore.csv`)
- **Source:** Publicly distributed Sample Superstore dataset ([GitHub raw mirror](https://raw.githubusercontent.com/leonism/sample-superstore/master/data/superstore.csv)), originally created by Tableau Software for BI education and widely used in data analytics portfolios.
- **Details & Attribution:** See [dataset/DATASET_SOURCE.md](dataset/DATASET_SOURCE.md). All calculations use the real dataset—no synthetic data or fabricated numbers.

---

## 3. Technology Stack
- **Data Cleaning & EDA:** Python 3.13, Pandas, NumPy, Matplotlib, Seaborn, Jupyter Notebook
- **Database & SQL:** PostgreSQL 18 (DDL, `\copy`, 22 analytical queries with Joins, Subqueries, CTEs, `DENSE_RANK`, `RANK`, `LAG`, `NTILE`, and Window Sums) + SQLite verification harness
- **BI & Visualization:** Power BI Desktop (Star Schema data model, 20+ DAX measures, custom JSON theme, 4-page layout guide)
- **Interactive Companion Web App:** Node.js + Express REST API + React 18, Tailwind CSS, Recharts, Lucide React

---

## 4. Project Architecture

```text
EDE/
├── dataset/
│   ├── raw/superstore.csv             # Original raw CSV (10,800 rows incl. 3 embedded sheets)
│   ├── processed/
│   │   ├── superstore_cleaned.csv     # Master cleaned & feature-engineered dataset (9,993 rows)
│   │   ├── regions.csv                # Normalized regions dimension (4 rows)
│   │   ├── customers.csv              # Normalized customers dimension (793 rows)
│   │   ├── products.csv               # Normalized products dimension (1,894 rows)
│   │   ├── orders.csv                 # Normalized orders header table (5,009 rows)
│   │   └── order_items.csv            # Normalized line-item fact table (9,993 rows)
│   └── DATASET_SOURCE.md              # Source URL, licensing & raw structure audit
├── notebooks/
│   ├── data_cleaning.ipynb            # Executed Python data cleaning & normalization notebook
│   └── eda_analysis.ipynb             # Executed 10-part EDA notebook with charts & findings
├── sql/
│   ├── database_schema.sql            # PostgreSQL 3NF schema (PKs, FKs, CHECKs, indexes)
│   ├── data_import.sql                # PostgreSQL \copy import & row verification script
│   ├── analysis_queries.sql           # 22 Basic, Intermediate & Advanced SQL queries
│   └── verify_sql.py                  # Automated SQLite test runner verifying all 22 queries
├── powerbi/
│   ├── DAX_Measures.dax               # Complete DAX measures & Calendar Date table
│   ├── theme_ecommerce.json           # Custom Power BI theme (colors & typography)
│   └── POWERBI_BUILD_GUIDE.md         # Step-by-step guide to assemble sales_dashboard.pbix
├── web-dashboard/
│   ├── backend/server.js              # Express REST API computing live filtered analytics
│   └── frontend/                      # React + Tailwind + Recharts 4-page web dashboard
├── reports/
│   ├── business_insights.md           # 12 data-backed insights & actionable recommendations
│   └── analysis_report.md             # Technical summary of methodology & KPI tables
├── screenshots/                       # High-resolution EDA charts & visual exports
├── requirements.txt
├── .gitignore
└── README.md
```

---

## 5. Data Cleaning Methodology (`notebooks/data_cleaning.ipynb`)
1. **Multi-Table Extraction:** Discovered that `superstore.csv` concatenated three sheets (`Orders`: 9,994 rows; `People`: 4 Regional Managers; `Returns`: 800 return rows). Split them cleanly into structured DataFrames.
2. **Deduplication:** Identified and removed **1 exact duplicate order line** (`Order ID = US-2015-150119`, `Row ID 3407`), producing **9,993** unique line items.
3. **Missing Values & Postal Code Repair:** Imputed **11 missing `Postal Code` rows** in `Burlington, Vermont` with `'05401'` and zero-padded 4-digit East Coast ZIP codes (`06824`, `07090`) to preserve 5-character string formatting.
4. **Validation & Outliers:** Verified `0` invalid ship dates (`Ship Date < Order Date`), `0` non-positive sales/quantities, and `0` cases where `Profit > Sales`. Profiled IQR outliers and intentionally retained valid enterprise B2B orders.
5. **Feature Engineering:** Added `Order Year`, `Order Month`, `Order Year-Month`, `Order Quarter`, `Shipping Days`, `Unit Price`, `Estimated Cost`, `Profit Margin %`, `Discount Band`, `Regional Manager`, and `Is Returned`.
6. **Catalog Integrity:** Engineered a surrogate `product_key` (`1..1,894`) because 32 raw `Product ID`s appeared with multiple `Product Name` strings.

---

## 6. Exploratory Data Analysis (`notebooks/eda_analysis.ipynb`)
Performed 10 structured analyses—each containing a **Business Question**, **Python Code**, **Matplotlib/Seaborn Chart**, **Actual Finding**, and **Business Interpretation**:

| # | Analysis Topic | Visual Export |
| :---: | :--- | :--- |
| 1 | Overall Sales & Revenue KPIs | [eda_01_overall_sales.png](screenshots/eda_01_overall_sales.png) |
| 2 | Monthly & Yearly Seasonality Trends | [eda_02_monthly_trends.png](screenshots/eda_02_monthly_trends.png) |
| 3 | Category Revenue & Margin Comparison | [eda_03_category_performance.png](screenshots/eda_03_category_performance.png) |
| 4 | Sub-Category Profit & Loss Breakdown | [eda_04_subcategory_performance.png](screenshots/eda_04_subcategory_performance.png) |
| 5 | Top 10 Products by Revenue | [eda_05_top10_products_revenue.png](screenshots/eda_05_top10_products_revenue.png) |
| 6 | Top 10 Products by Units Sold | [eda_06_top10_products_quantity.png](screenshots/eda_06_top10_products_quantity.png) |
| 7 | Region & State Performance | [eda_07_regional_performance.png](screenshots/eda_07_regional_performance.png) |
| 8 | Customer Purchasing Behavior | [eda_08_customer_behavior.png](screenshots/eda_08_customer_behavior.png) |
| 9 | Profit & Loss SKU Analysis | [eda_09_profit_and_loss.png](screenshots/eda_09_profit_and_loss.png) |
| 10 | Discount vs. Profitability Impact | [eda_10_discount_vs_profitability.png](screenshots/eda_10_discount_vs_profitability.png) |

---

## 7. SQL Analysis Highlights (`sql/analysis_queries.sql`)

Example advanced query (MoM Growth & Running Totals using **CTEs** and **Window Functions**):

```sql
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
```

All **22 queries** were executed and verified (`22/22 PASS`) via `python sql/verify_sql.py`.

---

## 8. Key Business Insights (`reports/business_insights.md`)

1. **Discounting >30% is the #1 profit destroyer:** `0%` discount orders earn **\$320,987.60** (**29.51% margin**, 0% loss rate), whereas `>30%` discount orders (1,166 lines) lose **-\$125,006.78** (**-48.16% margin**, **97.77% loss rate**; correlation `r = -0.8645`).
2. **Furniture margin crisis:** Furniture generates **32.29% of revenue (\$741,718)** yet only **6.45% of profit (\$18,463; 2.49% margin)** due to losses in **Tables (-\$17,725)** and **Bookcases (-\$3,473)**.
3. **Technology drives half of all profit:** Technology generates **\$145,455** (**50.79%** of total profit, **17.40% margin**), led by **Copiers (37.20% margin)**.
4. **4 states drive >\$70K in losses:** **Texas (-\$25,729)**, **Ohio (-\$16,959)**, **Pennsylvania (-\$15,560)**, and **Illinois (-\$12,608)** offset gains from **California (+\$76,381)** and **New York (+\$74,039)**.
5. **Revenue vs. profit mismatch on VIPs:** #1 spender **Sean Miller** (\$25,043 rev) generated **-\$1,981 net loss**, whereas **Tamara Chand** (\$19,052 rev) delivered **+\$8,981 profit**.

See all 12 insights and recommendations in [reports/business_insights.md](reports/business_insights.md).

---

## 9. Power BI & Web Companion Dashboards
- **Power BI:** Open Power BI Desktop and follow [powerbi/POWERBI_BUILD_GUIDE.md](powerbi/POWERBI_BUILD_GUIDE.md) using `dataset/processed/*.csv`, [powerbi/DAX_Measures.dax](powerbi/DAX_Measures.dax), and [powerbi/theme_ecommerce.json](powerbi/theme_ecommerce.json) to save `powerbi/sales_dashboard.pbix`. *(Note: `.pbix` is a proprietary binary compiled in Power BI Desktop and is not pre-generated.)*
- **Web Dashboard:** Interactive 4-page React + Recharts app backed by Express REST API (`web-dashboard/`).

---

## 10. How to Run Locally

### 1. Python Notebooks & SQL Verification
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Verify all 22 SQL queries against normalized schema
python sql/verify_sql.py
```

### 2. PostgreSQL Database Setup (Optional if Postgres 18 is running)
```powershell
createdb -U postgres ecommerce_sales
psql -U postgres -d ecommerce_sales -f sql/database_schema.sql
psql -U postgres -d ecommerce_sales -f sql/data_import.sql
psql -U postgres -d ecommerce_sales -f sql/analysis_queries.sql
```

### 3. Interactive Web Dashboard (Backend + Frontend)
```powershell
# Terminal 1: Start Express Analytics API (port 5000)
cd web-dashboard/backend
npm install
npm start

# Terminal 2: Start React Vite Dashboard (port 5173)
cd web-dashboard/frontend
npm install
npm run dev
```

---

## 11. Future Improvements
- Integrate customer **RFM & Cohort Churn** survival curves using Python `lifetimes`.
- Add automated **discount anomaly alerts** and **ARIMA/Prophet monthly revenue forecasting**.
- Containerize the PostgreSQL + Express + React stack via `docker-compose.yml` for one-command cloud deployment.
