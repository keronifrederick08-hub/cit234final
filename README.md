# ShopLedger — Small Business Inventory & Point-of-Sale System

**Author:** Keroni Frederick (IT2B)  
**Course:** CIT234 — Data Structures and Algorithms  
**Topic:** #10 Small Business Inventory and Sales  

---

## Overview

**ShopLedger** is a browser-based Point-of-Sale (POS) and inventory management application built for local retail shops and mini-marts in Grenada. It replaces error-prone pen-and-paper notebooks with fast product lookups, live stock tracking, single-click sale reversal, and an automatically prioritized restock report.

---

## Features

- **Store Dashboard (`index.html`):** Displays active product count, total shelf units, daily sales revenue ($ XCD), low-stock alerts, a quick-sale widget, and recent transactions.
- **Point of Sale Register (`pos.html`):** Allows cashiers to ring up items by Product Code (SKU) or quick-select from the catalog, calculates line totals automatically, logs session receipts, and reverses mistaken sales with **Undo Last Sale**.
- **Inventory Management (`inventory.html`):** Full searchable and filterable product catalog with forms to add new items, restock existing items (`+5 Stock`), and remove discontinued products.
- **Priority Restock Report (`restock.html`):** Automatically identifies items at or below their minimum stock threshold, orders them from lowest remaining quantity to highest, calculates suggested restock quantities and estimated supplier costs, and supports printable restock sheets.
- **Persistent Session State:** Uses browser `localStorage` so inventory and sales stay synchronized across all pages.

---

## Data Structures & Algorithms Used

All store operations in `app.js` are powered by classic data structures and algorithms:

| Component | Structure / Algorithm | Purpose | Time Complexity (Avg) |
| :--- | :--- | :--- | :--- |
| **Product Catalog** | **Singly Linked List** (`InventoryLinkedList`) | Dynamically stores product nodes without fixed array size limits | $O(1)$ head insert, $O(n)$ traversal |
| **SKU Lookup Index** | **Binary Search Tree** (`ProductBST`) | Fast product lookup by numeric SKU during checkout, restocking, and undo | $O(\log n)$ search & insert |
| **Sales History** | **LIFO Stack** (`SalesStack`) | Stores completed transactions so the most recent sale can be reversed immediately | $O(1)$ push & pop |
| **Restock Ordering** | **Insertion Sort** (`insertionSortByQty`) | Sorts low-stock items in ascending order of remaining quantity | $O(k)$ best, $O(k^2)$ worst |

---

## Project Structure

```text
ShopLedger_Website/
├── index.html      # Store Dashboard & KPI overview
├── pos.html        # Point of Sale checkout & receipt log
├── inventory.html  # Product catalog & stock management
├── restock.html    # Prioritized low-stock supplier report
├── style.css       # Clean, responsive blue & white stylesheet
├── app.js          # Core Linked List, BST, Stack, and Insertion Sort engine
└── README.md       # Project documentation & setup instructions
```

---

## How to Run in Visual Studio Code

1. Download and extract `ShopLedger_Website_v3.zip`.
2. Open **Visual Studio Code**, click **File > Open Folder...**, and select the `ShopLedger_Website` folder.
3. **Run with Live Server (Recommended):**
   - Install the **Live Server** extension in VS Code if not already installed.
   - Right-click `index.html` in the Explorer sidebar and select **Open with Live Server**.
4. **Or Open Directly in a Browser:**
   - Double-click `index.html` in your file manager to launch the application offline.
