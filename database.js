
/* ==================================
   ROVASTOCK DATABASE
   RovaPoco Software
================================== */

const ROVA_DB_KEY = "ROVASTOCK_DATABASE_V1";

const DEFAULT_DATABASE = {
  products: [],
  sales: [],
  expenses: [],
  daySummaries: [],
  settings: {
    theme: "ten",
    currency: "TRY"
  }
};

function cloneDefaultDatabase() {
  return JSON.parse(JSON.stringify(DEFAULT_DATABASE));
}

function loadDatabase() {
  try {
    const saved = localStorage.getItem(ROVA_DB_KEY);

    if (!saved) {
      const fresh = cloneDefaultDatabase();
      localStorage.setItem(ROVA_DB_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const data = JSON.parse(saved);

    return {
      products: Array.isArray(data.products) ? data.products : [],
      sales: Array.isArray(data.sales) ? data.sales : [],
      expenses: Array.isArray(data.expenses) ? data.expenses : [],
      daySummaries: Array.isArray(data.daySummaries)
        ? data.daySummaries : [],
      settings: {
        ...DEFAULT_DATABASE.settings,
        ...(data.settings || {})
      }
    };
  } catch (error) {
    console.error("ROVASTOCK veri okuma hatası:", error);
    return cloneDefaultDatabase();
  }
}

let ROVA_DATABASE = loadDatabase();

function saveDatabase() {
  try {
    localStorage.setItem(
      ROVA_DB_KEY,
      JSON.stringify(ROVA_DATABASE)
    );
    return true;
  } catch (error) {
    console.error("ROVASTOCK veri kaydetme hatası:", error);
    alert("Veriler kaydedilemedi. Tarayıcı depolama alanını kontrol edin.");
    return false;
  }
}

/* ÜRÜN İŞLEMLERİ */

function getProducts() {
  return ROVA_DATABASE.products;
}

function getProduct(id) {
  return ROVA_DATABASE.products.find(
    product => String(product.id) === String(id)
  );
}

function addProduct(product) {
  const newProduct = {
    id: createId(),
    name: product.name || "",
    category: product.category || "Diğer",
    brand: product.brand || "",
    model: product.model || "",
    variant: product.variant || "",
    imei: product.imei || "",
    buyPrice: Number(product.buyPrice) || 0,
    sellPrice: Number(product.sellPrice) || 0,
    stock: Math.max(0, Number(product.stock) || 0),
    createdAt: new Date().toISOString()
  };

  ROVA_DATABASE.products.push(newProduct);
  return saveDatabase() ? newProduct : null;
}

function updateProduct(id, changes) {
  const product = getProduct(id);

  if (!product) return false;

  Object.assign(product, changes);
  return saveDatabase();
}

function deleteProduct(id) {
  const index = ROVA_DATABASE.products.findIndex(
    product => String(product.id) === String(id)
  );

  if (index === -1) return false;

  ROVA_DATABASE.products.splice(index, 1);
  return saveDatabase();
}

/* SATIŞ İŞLEMLERİ */

function getSales() {
  return ROVA_DATABASE.sales;
}

function addSale(productId, quantity, payment) {
  const product = getProduct(productId);
  const amount = Number(quantity);

  if (!product) {
    return { success: false, message: "Ürün bulunamadı." };
  }

  if (!Number.isInteger(amount) || amount < 1) {
    return { success: false, message: "Geçerli bir adet girin." };
  }

  if (product.stock < amount) {
    return { success: false, message: "Yeterli stok bulunmuyor." };
  }

  const sale = {
    id: createId(),
    productId: product.id,
    productName: product.name,
    quantity: amount,
    unitPrice: product.sellPrice,
    unitCost: product.buyPrice,
    total: product.sellPrice * amount,
    cost: product.buyPrice * amount,
    payment: payment || "Nakit",
    date: new Date().toISOString()
  };

  product.stock -= amount;
  ROVA_DATABASE.sales.push(sale);

  if (!saveDatabase()) {
    product.stock += amount;
    ROVA_DATABASE.sales.pop();
    return { success: false, message: "Satış kaydedilemedi." };
  }

  return { success: true, sale };
}

/* GİDER İŞLEMLERİ */

function getExpenses() {
  return ROVA_DATABASE.expenses;
}

function addExpenseRecord(name, category, amount) {
  const value = Number(amount);

  if (!name || !name.trim()) {
    return { success: false, message: "Gider adı girin." };
  }

  if (!Number.isFinite(value) || value <= 0) {
    return { success: false, message: "Geçerli bir tutar girin." };
  }

  const expense = {
    id: createId(),
    name: name.trim(),
    category: category || "Diğer",
    amount: value,
    date: new Date().toISOString()
  };

  ROVA_DATABASE.expenses.push(expense);

  if (!saveDatabase()) {
    ROVA_DATABASE.expenses.pop();
    return { success: false, message: "Gider kaydedilemedi." };
  }

  return { success: true, expense };
}

function deleteExpense(id) {
  const index = ROVA_DATABASE.expenses.findIndex(
    expense => String(expense.id) === String(id)
  );

  if (index === -1) return false;

  ROVA_DATABASE.expenses.splice(index, 1);
  return saveDatabase();
}

/* GÜN SONU */

function saveDaySummary(summary) {
  const record = {
    id: createId(),
    date: new Date().toISOString(),
    ...summary
  };

  ROVA_DATABASE.daySummaries.push(record);
  return saveDatabase() ? record : null;
}

/* AYARLAR */

function getSetting(key) {
  return ROVA_DATABASE.settings[key];
}

function setSetting(key, value) {
  ROVA_DATABASE.settings[key] = value;
  return saveDatabase();
}

/* YEDEKLEME */

function exportDatabase() {
  return JSON.stringify(ROVA_DATABASE, null, 2);
}

function importDatabase(jsonText) {
  try {
    const imported = JSON.parse(jsonText);

    if (
      !imported ||
      typeof imported !== "object" ||
      !Array.isArray(imported.products) ||
      !Array.isArray(imported.sales) ||
      !Array.isArray(imported.expenses)
    ) {
      throw new Error("Geçersiz yedek dosyası.");
    }

    const safeData = {
      products: imported.products,
      sales: imported.sales,
      expenses: imported.expenses,
      daySummaries: Array.isArray(imported.daySummaries)
        ? imported.daySummaries : [],
      settings: {
        ...DEFAULT_DATABASE.settings,
        ...(imported.settings || {})
      }
    };

    const previous = ROVA_DATABASE;
    ROVA_DATABASE = safeData;

    if (!saveDatabase()) {
      ROVA_DATABASE = previous;
      return false;
    }

    return true;
  } catch (error) {
    console.error("Yedek geri yükleme hatası:", error);
    return false;
  }
}

/* YARDIMCI */

function createId() {
  if (window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }

  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 10);
}

function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return {
    start: start.toISOString(),
    end: end.toISOString()
  };
}

function isToday(dateString) {
  const date = new Date(dateString);
  const today = new Date();

  return date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate();
}

function getTodaySales() {
  return ROVA_DATABASE.sales
    .filter(sale => isToday(sale.date))
    .reduce((total, sale) => total + Number(sale.total || 0), 0);
}

function getTodayExpenses() {
  return ROVA_DATABASE.expenses
    .filter(expense => isToday(expense.date))
    .reduce((total, expense) => total + Number(expense.amount || 0), 0);
}

function getTotalStock() {
  return ROVA_DATABASE.products.reduce(
    (total, product) => total + Number(product.stock || 0), 0
  );
}

function getTotalSales() {
  return ROVA_DATABASE.sales.reduce(
    (total, sale) => total + Number(sale.total || 0), 0
  );
}

function getTotalExpenses() {
  return ROVA_DATABASE.expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0), 0
  );
    }
      window.DB = {
  load: () => ROVA_DATABASE,
  save: (data) => {
    ROVA_DATABASE = data;
    return saveDatabase();
  },
  getProduct,
  addProduct,
  updateProduct,
  deleteProduct,
  addSale,
  getSales,
  addExpenseRecord,
  getExpenses,
  deleteExpense,
  import: importDatabase,
  exportData: exportDatabase
};
