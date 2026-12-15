"""
SQL Schema & Query Verification Runner (SQLite Verification Harness)
Loads dataset/processed/{regions,customers,products,orders,order_items}.csv into SQLite
with foreign keys enabled, executes all 22 queries from sql/analysis_queries.sql
(adapting PostgreSQL-only casts/date formatting to SQLite), and prints results.
"""

import csv
import re
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "dataset" / "processed"
QUERIES_PATH = ROOT / "sql" / "analysis_queries.sql"


def create_sqlite_schema(conn: sqlite3.Connection) -> None:
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.executescript(
        """
        DROP TABLE IF EXISTS order_items;
        DROP TABLE IF EXISTS orders;
        DROP TABLE IF EXISTS products;
        DROP TABLE IF EXISTS customers;
        DROP TABLE IF EXISTS regions;

        CREATE TABLE regions (
            region_id        INTEGER PRIMARY KEY,
            region_name      TEXT NOT NULL UNIQUE,
            regional_manager TEXT NOT NULL
        );

        CREATE TABLE customers (
            customer_id   TEXT PRIMARY KEY,
            customer_name TEXT NOT NULL,
            segment       TEXT NOT NULL CHECK (segment IN ('Consumer', 'Corporate', 'Home Office'))
        );

        CREATE TABLE products (
            product_key  INTEGER PRIMARY KEY,
            product_id   TEXT NOT NULL,
            category     TEXT NOT NULL,
            sub_category TEXT NOT NULL,
            product_name TEXT NOT NULL,
            UNIQUE (product_id, product_name)
        );

        CREATE TABLE orders (
            order_id    TEXT PRIMARY KEY,
            order_date  TEXT NOT NULL,
            ship_date   TEXT NOT NULL,
            ship_mode   TEXT NOT NULL,
            customer_id TEXT NOT NULL REFERENCES customers(customer_id),
            region_id   INTEGER NOT NULL REFERENCES regions(region_id),
            country     TEXT NOT NULL,
            state       TEXT NOT NULL,
            city        TEXT NOT NULL,
            postal_code TEXT NOT NULL,
            is_returned INTEGER NOT NULL DEFAULT 0,
            CHECK (ship_date >= order_date)
        );

        CREATE TABLE order_items (
            order_item_id INTEGER PRIMARY KEY,
            order_id      TEXT NOT NULL REFERENCES orders(order_id),
            product_key   INTEGER NOT NULL REFERENCES products(product_key),
            sales         REAL NOT NULL CHECK (sales >= 0),
            quantity      INTEGER NOT NULL CHECK (quantity > 0),
            discount      REAL NOT NULL CHECK (discount >= 0 AND discount <= 1),
            profit        REAL NOT NULL,
            unit_price    REAL NOT NULL,
            profit_margin REAL NOT NULL
        );
        """
    )


def load_csv(conn: sqlite3.Connection, table: str, csv_path: Path, bool_cols=()) -> int:
    with open(csv_path, encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        headers = next(reader)
        rows = []
        bool_idxs = [headers.index(c) for c in bool_cols if c in headers]
        for r in reader:
            for idx in bool_idxs:
                r[idx] = 1 if r[idx].strip().lower() in ("true", "1", "yes") else 0
            rows.append(r)
    placeholders = ",".join(["?"] * len(headers))
    conn.executemany(f"INSERT INTO {table} ({','.join(headers)}) VALUES ({placeholders})", rows)
    return len(rows)


def pg_to_sqlite(sql: str) -> str:
    """Translate PostgreSQL syntax elements in analysis_queries.sql to SQLite."""
    q = sql
    q = re.sub(r"TO_CHAR\(([^,]+),\s*'YYYY-MM'\)", r"strftime('%Y-%m', \1)", q)
    q = re.sub(r"EXTRACT\(YEAR FROM ([^)]+)\)::int", r"CAST(strftime('%Y', \1) AS INTEGER)", q)
    q = q.replace("::numeric", "")
    q = q.replace("::int", "")
    q = q.replace("WHEN o.is_returned THEN", "WHEN o.is_returned = 1 THEN")
    return q


def split_queries(sql_text: str):
    """Extract individual -- Query N: ... statements."""
    pattern = re.compile(r"(-- Query \d+:[^\n]*\n.*?)(?=(?:-- Query \d+:|\Z))", re.DOTALL)
    matches = pattern.findall(sql_text)
    results = []
    for block in matches:
        lines = [ln for ln in block.splitlines() if not ln.strip().startswith("--") or ln.strip().startswith("-- Query")]
        title = lines[0].replace("-- ", "").strip()
        stmt = "\n".join(lines[1:]).strip()
        # Strip trailing section banner comments if any
        stmt = re.sub(r"\n-- =+.*", "", stmt, flags=re.DOTALL).strip()
        results.append((title, stmt))
    return results


def main() -> None:
    conn = sqlite3.connect(":memory:")
    create_sqlite_schema(conn)

    counts = {
        "regions": load_csv(conn, "regions", DATA_DIR / "regions.csv"),
        "customers": load_csv(conn, "customers", DATA_DIR / "customers.csv"),
        "products": load_csv(conn, "products", DATA_DIR / "products.csv"),
        "orders": load_csv(conn, "orders", DATA_DIR / "orders.csv", bool_cols=("is_returned",)),
        "order_items": load_csv(conn, "order_items", DATA_DIR / "order_items.csv"),
    }
    conn.commit()
    print("Loaded normalized tables into SQLite (FKs ON):", counts)

    sql_text = QUERIES_PATH.read_text(encoding="utf-8")
    queries = split_queries(sql_text)
    print(f"Found {len(queries)} SQL queries to verify.\n")

    for title, pg_sql in queries:
        sqlite_sql = pg_to_sqlite(pg_sql)
        cur = conn.execute(sqlite_sql)
        cols = [d[0] for d in cur.description]
        rows = cur.fetchall()
        print(f"[PASS] {title} -> {len(rows)} row(s) | cols={cols}")
        for r in rows[:3]:
            print("   ", r)

    print(f"\nAll {len(queries)} queries executed successfully with 0 errors.")


if __name__ == "__main__":
    main()
