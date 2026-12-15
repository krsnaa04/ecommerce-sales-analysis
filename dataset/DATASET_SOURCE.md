# Dataset Source & Licensing Documentation

## Dataset Overview
- **Dataset Name:** Sample Superstore Sales Dataset (US Retail / E-Commerce Orders, 2015–2018)
- **Local Raw File:** `dataset/raw/superstore.csv`
- **Source URL:** `https://raw.githubusercontent.com/leonism/sample-superstore/master/data/superstore.csv`
- **Origin & Attribution:** Originally distributed as the **Sample - Superstore** workbook with Tableau Software for educational, business intelligence, and analytics training purposes, and widely republished in open data repositories (Kaggle / GitHub) for portfolio and educational data analysis.

## Licensing & Usage Notes
- Publicly available sample dataset provided for educational, demonstration, and analytics portfolio projects.
- Contains fictionalized U.S. retail/e-commerce transactions across 4 regions (`West`, `East`, `Central`, `South`), 3 categories (`Furniture`, `Office Supplies`, `Technology`), and 17 sub-categories.
- **No synthetic data was generated or substituted** — all metrics, insights, and dashboard visuals are computed directly from this raw dataset.

## Raw File Structure Discovery
Upon inspecting `dataset/raw/superstore.csv` (10,800 total lines below header), three concatenated worksheet exports were identified inside the single CSV:
1. **Orders Table (Rows 1–9,994):** 21 columns (`Row ID`, `Order ID`, `Order Date`, `Ship Date`, `Ship Mode`, `Customer ID`, `Customer Name`, `Segment`, `Country`, `City`, `State`, `Postal Code`, `Region`, `Product ID`, `Category`, `Sub-Category`, `Product Name`, `Sales`, `Quantity`, `Discount`, `Profit`).
2. **Regional Managers / People Table (4 records after `Person,Region` header):** Maps each U.S. region to its regional manager (`Anna Andreadi` -> West, `Chuck Magee` -> East, `Kelly Williams` -> Central, `Cassandra Brandow` -> South).
3. **Returns Table (800 records after `Returned,Order ID` header):** Marks 296 unique `Order ID`s as returned (`Yes`).

During data cleaning (`notebooks/data_cleaning.ipynb`), these three tables are cleanly separated, audited, deduplicated, enriched, and saved to `dataset/processed/`.
