/* =========================================================
   ShopLedger Core Engine
   Backed by:
   - Singly Linked List (Product Catalog)
   - Binary Search Tree (Fast SKU Lookup)
   - LIFO Stack (Transaction History & Undo)
   - Insertion Sort (Urgent Low-Stock Ordering)
   ========================================================= */

const STORAGE_PRODUCTS_KEY = "shopledger_products_v1";
const STORAGE_SALES_KEY = "shopledger_sales_v1";

// 1. Singly Linked List
class ProductNode {
  constructor(id, name, category, price, qty, reorderLevel) {
    this.id = Number(id);
    this.name = String(name);
    this.category = String(category);
    this.price = Number(price);
    this.qty = Number(qty);
    this.reorderLevel = Number(reorderLevel);
    this.next = null;
  }
}

class InventoryLinkedList {
  constructor() {
    this.head = null;
  }

  insertHead(node) {
    node.next = this.head;
    this.head = node;
  }

  removeById(id) {
    if (!this.head) return false;
    if (this.head.id === id) {
      this.head = this.head.next;
      return true;
    }
    let prev = this.head;
    let curr = this.head.next;
    while (curr) {
      if (curr.id === id) {
        prev.next = curr.next;
        return true;
      }
      prev = curr;
      curr = curr.next;
    }
    return false;
  }

  toArray() {
    const list = [];
    let curr = this.head;
    while (curr) {
      list.push(curr);
      curr = curr.next;
    }
    return list;
  }
}

// 2. Binary Search Tree (Indexed by SKU ID)
class BSTNode {
  constructor(productNode) {
    this.id = productNode.id;
    this.product = productNode;
    this.left = null;
    this.right = null;
  }
}

class ProductBST {
  constructor() {
    this.root = null;
  }

  insert(productNode) {
    const insertRec = (node, prod) => {
      if (!node) return new BSTNode(prod);
      if (prod.id < node.id) node.left = insertRec(node.left, prod);
      else if (prod.id > node.id) node.right = insertRec(node.right, prod);
      return node;
    };
    this.root = insertRec(this.root, productNode);
  }

  search(targetId) {
    let curr = this.root;
    while (curr) {
      if (targetId === curr.id) return curr.product;
      curr = targetId < curr.id ? curr.left : curr.right;
    }
    return null;
  }
}

// 3. LIFO Sales Stack
class SalesStack {
  constructor() {
    this.items = [];
  }

  push(sale) {
    this.items.push(sale);
  }

  pop() {
    return this.items.length === 0 ? null : this.items.pop();
  }

  peek() {
    return this.items.length === 0 ? null : this.items[this.items.length - 1];
  }
}

// 4. Insertion Sort (Ascending by current stock quantity)
function insertionSortByQty(arr) {
  const sorted = [...arr];
  for (let i = 1; i < sorted.length; i++) {
    const key = sorted[i];
    let j = i - 1;
    while (j >= 0 && sorted[j].qty > key.qty) {
      sorted[j + 1] = sorted[j];
      j--;
    }
    sorted[j + 1] = key;
  }
  return sorted;
}

// Global Store State
const inventoryList = new InventoryLinkedList();
let productIndex = new ProductBST();
const salesStack = new SalesStack();

const DEFAULT_PRODUCTS = [
  { id: 101, name: "Plantain Chips", category: "Snacks", price: 4.50, qty: 2, reorderLevel: 8 },
  { id: 102, name: "Nutmeg Syrup", category: "Local Goods", price: 15.00, qty: 6, reorderLevel: 5 },
  { id: 105, name: "Cocoa Balls (Pack)", category: "Local Goods", price: 8.50, qty: 12, reorderLevel: 5 },
  { id: 108, name: "Busta Soft Drink", category: "Beverages", price: 3.00, qty: 4, reorderLevel: 10 },
  { id: 110, name: "Local Honey (Jar)", category: "Pantry", price: 22.00, qty: 9, reorderLevel: 4 },
  { id: 114, name: "Tamarind Balls", category: "Snacks", price: 5.00, qty: 3, reorderLevel: 6 }
];

function rebuildBST() {
  productIndex = new ProductBST();
  inventoryList.toArray().forEach((prod) => productIndex.insert(prod));
}

function saveStoreData() {
  const plainProducts = inventoryList.toArray().map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    qty: p.qty,
    reorderLevel: p.reorderLevel
  }));
  localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(plainProducts));
  localStorage.setItem(STORAGE_SALES_KEY, JSON.stringify(salesStack.items));
}

function loadStoreData() {
  const savedProducts = localStorage.getItem(STORAGE_PRODUCTS_KEY);
  const savedSales = localStorage.getItem(STORAGE_SALES_KEY);

  const itemsToLoad = savedProducts ? JSON.parse(savedProducts) : DEFAULT_PRODUCTS;
  [...itemsToLoad].reverse().forEach((item) => {
    const node = new ProductNode(
      item.id,
      item.name,
      item.category || "General",
      item.price,
      item.qty,
      item.reorderLevel
    );
    inventoryList.insertHead(node);
  });
  rebuildBST();

  if (savedSales) {
    salesStack.items = JSON.parse(savedSales);
  }
}

function setBanner(message, isError = false) {
  const banner = document.getElementById("status-banner");
  if (!banner) return;
  banner.textContent = message;
  banner.className = isError ? "alert alert-error" : "alert alert-info";
}

// Shared Store Actions
function addProduct(id, name, category, price, qty, reorderLevel) {
  if (productIndex.search(id) !== null) return false;
  const node = new ProductNode(id, name, category, price, qty, reorderLevel);
  inventoryList.insertHead(node);
  productIndex.insert(node);
  saveStoreData();
  return true;
}

function restockProduct(id, addedQty) {
  const prod = productIndex.search(id);
  if (!prod || addedQty <= 0) return false;
  prod.qty += addedQty;
  saveStoreData();
  return prod;
}

function deleteProduct(id) {
  const removed = inventoryList.removeById(id);
  if (removed) {
    rebuildBST();
    saveStoreData();
  }
  return removed;
}

function recordSale(id, qtySold) {
  const prod = productIndex.search(id);
  if (!prod) return { ok: false, msg: `Product code #${id} not found.` };
  if (isNaN(qtySold) || qtySold <= 0) return { ok: false, msg: "Quantity must be at least 1." };
  if (qtySold > prod.qty) {
    return { ok: false, msg: `Insufficient stock for ${prod.name}. Only ${prod.qty} available.` };
  }

  prod.qty -= qtySold;
  const total = Number((prod.price * qtySold).toFixed(2));
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  salesStack.push({
    receiptNo: 1000 + salesStack.items.length + 1,
    productId: prod.id,
    name: prod.name,
    qtySold: qtySold,
    unitPrice: prod.price,
    total: total,
    time: timeStr
  });

  saveStoreData();
  return {
    ok: true,
    msg: `Sale completed: ${qtySold} x ${prod.name} ($${total.toFixed(2)} XCD).`
  };
}

function undoLastSale() {
  const last = salesStack.pop();
  if (!last) return { ok: false, msg: "No recent sales available to undo." };

  const prod = productIndex.search(last.productId);
  if (prod) {
    prod.qty += last.qtySold;
  }
  saveStoreData();
  return {
    ok: true,
    msg: `Reversed Receipt #${last.receiptNo}: returned ${last.qtySold} x ${last.name} to stock.`
  };
}

loadStoreData();
