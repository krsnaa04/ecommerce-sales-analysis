# Power BI Desktop Build Guide (`sales_dashboard.pbix`)

> **Note:** Microsoft Power BI Desktop uses a proprietary binary/SSAS `.pbix` format that must be assembled in Power BI Desktop (installed on this machine at `C:\Program Files\Microsoft Power BI Desktop\bin\PBIDesktop.exe`). This guide provides the exact step-by-step configuration, data model relationships, DAX measures, theme file, and page layouts so you can generate `powerbi/sales_dashboard.pbix` in under 15 minutes with verified numbers matching the SQL & Python outputs.

---

## Step 1: Load Normalized Data & Apply Theme
1. Open **Power BI Desktop**.
2. Go to **View -> Themes -> Browse for themes** and select `powerbi/theme_ecommerce.json`.
3. Click **Get Data -> Text/CSV** (or connect to PostgreSQL database `ecommerce_sales`) and load all 5 normalized files from `dataset/processed/`:
   - `orders.csv`
   - `order_items.csv`
   - `products.csv`
   - `customers.csv`
   - `regions.csv`
4. Verify in **Transform Data (Power Query)** that:
   - `orders[postal_code]` is stored as **Text** (preserves leading zeros like `05401`, `06824`).
   - `orders[order_date]` and `orders[ship_date]` are **Date** types.
   - `order_items[sales]`, `order_items[profit]`, `order_items[discount]` are **Decimal Number**.
   - `orders[is_returned]` is **True/False**.

---

## Step 2: Create Calendar Table & Star Schema Relationships
1. Go to **Modeling -> New Table** and paste the `DimDate` formula from [DAX_Measures.dax](DAX_Measures.dax).
2. Mark `DimDate` as a Date Table (**Table tools -> Mark as date table -> Select `Date`**).
3. In **Model View**, configure the following **One-to-Many (`1:*`) single-direction** relationships:
   - `DimDate[Date]` (1) -> `orders[order_date]` (*)
   - `regions[region_id]` (1) -> `orders[region_id]` (*)
   - `customers[customer_id]` (1) -> `orders[customer_id]` (*)
   - `orders[order_id]` (1) -> `order_items[order_id]` (*)
   - `products[product_key]` (1) -> `order_items[product_key]` (*)
4. Create a dedicated `_Measures` table (**Enter Data** -> name `_Measures`) and add all measures from `powerbi/DAX_Measures.dax`.

### Expected Verified KPI Totals (Sanity Check)
- **Total Revenue:** `$2,296,919.49`
- **Total Profit:** `$286,409.08`
- **Total Orders:** `5,009`
- **Total Customers:** `793`
- **Average Order Value (AOV):** `$458.56`
- **Profit Margin %:** `12.47%`

---

## Step 3: Build the 4 Report Pages & Global Slicers

### Persistent Slicer Panel (Apply across all 4 pages via Sync Slicers)
Add 5 clean dropdown/between slicers on the top or left rail:
1. **Date Range:** `DimDate[Date]` (Between slider)
2. **Region:** `regions[region_name]`
3. **Category:** `products[category]`
4. **Product:** `products[product_name]` (Search enabled)
5. **Customer Segment:** `customers[segment]`

---

### Page 1: Executive Overview
- **Top Row — 6 KPI Cards:** `Total Revenue`, `Total Profit`, `Total Orders`, `Total Customers`, `Average Order Value (AOV)`, `Profit Margin %`.
- **Line & Area Chart:** `Monthly Revenue Trend` — Axis: `DimDate[Year-Month]`, Values: `[Total Revenue]`, `[Total Profit]`.
- **Donut / Bar Chart:** `Revenue by Category` — Legend: `products[category]`, Values: `[Total Revenue]`.
- **Clustered Column Chart:** `Revenue by Region` — Axis: `regions[region_name]`, Values: `[Total Revenue]`, `[Total Profit]`.
- **Horizontal Bar Chart:** `Top 10 Products` — Axis: `products[product_name]`, Values: `[Total Revenue]` (Top N filter = 10 by `[Total Revenue]`).
- **Scatter Chart:** `Sales vs. Profit` — Details: `products[sub_category]`, X: `[Total Revenue]`, Y: `[Total Profit]`, Size: `[Total Units Sold]`, Legend: `products[category]`.

---

### Page 2: Product Performance
- **Horizontal Bar Chart:** `Top 10 Products by Sales` (Top N = 10 by `[Total Revenue]`).
- **Horizontal Bar Chart:** `Top 10 Products by Profit` (Top N = 10 by `[Total Profit]`).
- **Clustered Bar Chart:** `Category-Wise Revenue & Profit` (`products[category]`).
- **Matrix / Combo Chart:** `Sub-Category Performance` (`products[sub_category]` with `[Total Revenue]`, `[Total Profit]`, `[Profit Margin %]`, `[Total Units Sold]`).
- **Treemap / Bar Chart:** `Quantity Sold by Product` (Top 15 by `[Total Units Sold]`).
- **Table Visual:** `Loss-Making Products` — Filter `Total Profit < 0`, sorted ascending by `[Total Profit]`, columns: `Product Name`, `Category`, `Sub-Category`, `[Total Revenue]`, `[Total Profit]`, `[Average Discount %]`.

---

### Page 3: Customer Analytics
- **Top Row — 3 KPI Cards:** `Total Customers` (`793`), `Repeat Customer %` (`98.49%`), `Average Revenue per Customer` (`$2,896.49`).
- **Horizontal Bar Chart:** `Top 10 Customers` — Axis: `customers[customer_name]`, Values: `[Total Revenue]`, Tooltips: `[Total Profit]`, `[Total Orders]`.
- **Column Chart:** `Customer Purchase Frequency` — Calculated column on `customers` (`Customer Order Count = CALCULATE(DISTINCTCOUNT(orders[order_id]))`) binned vs `COUNT(customers[customer_id])`.
- **Clustered Bar + Donut Chart:** `Customer Segmentation` — `customers[segment]` (`Consumer`, `Corporate`, `Home Office`) showing `[Total Revenue]`, `[Total Profit]`, `[Profit Margin %]`, and `[Total Customers]`.

---

### Page 4: Regional Analysis
- **Clustered Bar Chart:** `Sales by Region` (`regions[region_name]` + `regions[regional_manager]`).
- **Clustered Bar Chart:** `Profit by Region` (`regions[region_name]` with conditional red/green formatting on `[Profit Margin %]`).
- **Table / Bar Chart:** `State-Wise Performance` — `orders[state]` with `[Total Revenue]`, `[Total Profit]`, `[Profit Margin %]`, `[Total Orders]` (conditional color scale on `[Total Profit]`).
- **Clustered Column Chart:** `Regional Sales Comparison` — Axis: `DimDate[Year]`, Legend: `regions[region_name]`, Values: `[Total Revenue]`.
- **Filled Map / Bubble Map:** `Geographic Visualization` — Location: `orders[state]` (Data Category: State or Province, Country: `orders[country]`), Bubble Size: `[Total Revenue]`, Color Saturation: `[Total Profit]`.

---

## Step 4: Save & Export Screenshots
1. Save the file to `powerbi/sales_dashboard.pbix`.
2. Export or screenshot each of the 4 pages into `screenshots/` (`powerbi_page1_overview.png`, `powerbi_page2_products.png`, `powerbi_page3_customers.png`, `powerbi_page4_regions.png`).
