
/* ==========================================
   ROVASTOCK
   RovaPoco Software
   Application Engine
========================================== */

let editingProductId = null;
let currentPage = "dashboard";

const $ = id => document.getElementById(id);

const money = value =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 2
  }).format(Number(value) || 0);

const escapeHTML = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);

const all = () => DB.load();

/* BAŞLANGIÇ */

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    if ($("splash")) $("splash").classList.add("hidden");
    if ($("themePicker")) $("themePicker").classList.remove("hidden");
  }, 1200);

  const search = $("productSearch");
  if (search) {
    search.addEventListener("input", renderProducts);
  }

  const category = $("pCategory");
  if (category) {
    category.addEventListener("change", updateProductFields);
  }

  const brand = $("pBrand");
  if (brand) {
    brand.addEventListener("change", () => {
      if (typeof loadPhoneModels === "function") loadPhoneModels();
    });
  }

  const model = $("pModel");
  if (model) {
    model.addEventListener("change", () => {
      if (typeof updatePhoneName === "function") updatePhoneName();
    });
  }

  const saleProduct = $("saleProduct");
  const saleQuantity = $("saleQuantity");

  if (saleProduct) saleProduct.addEventListener("change", updateSaleTotal);
  if (saleQuantity) saleQuantity.addEventListener("input", updateSaleTotal);

  const restore = $("restoreFile");
  if (restore) restore.addEventListener("change", restoreBackup);

  renderAll();
});

/* TEMA VE UYGULAMA */

window.startApp = function(theme) {
  const allowed = ["seven", "eleven", "ten"];
  if (!allowed.includes(theme)) theme = "ten";

  document.body.classList.remove(
    "theme-seven", "theme-eleven", "theme-ten"
  );
  document.body.classList.add("theme-" + theme);

  DB.save({
    ...DB.load(),
    settings: {
      ...DB.load().settings,
      theme
    }
  });

  if ($("themePicker")) $("themePicker").classList.add("hidden");
  if ($("splash")) $("splash").classList.add("hidden");
  if ($("app")) $("app").classList.remove("hidden");

  showPage("dashboard");
  renderAll();
};

window.changeTheme = function() {
  if ($("app")) $("app").classList.add("hidden");
  if ($("themePicker")) $("themePicker").classList.remove("hidden");
};

window.showPage = function(page) {
  const allowed = ["dashboard", "products", "sales", "expenses", "reports"];
  if (!allowed.includes(page)) return;

  currentPage = page;

  document.querySelectorAll(".page").forEach(element => {
    element.classList.add("hidden");
  });

  const target = $("page-" + page);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".nav-item").forEach(element => {
    element.classList.remove("active");
    if (element.dataset.page === page) {
      element.classList.add("active");
    }
  });

  const titles = {
    dashboard: "Genel Bakış",
    products: "Ürün ve Stok Yönetimi",
    sales: "Satış İşlemleri",
    expenses: "Gider Yönetimi",
    reports: "Raporlar"
  };

  if ($("pageTitle")) $("pageTitle").textContent = titles[page];
  if ($("pageName")) $("pageName").textContent = titles[page];

  renderAll();
};

/* TÜM EKRANLARI YENİLE */

function renderAll() {
  renderDashboard();
  renderProducts();
  renderSaleOptions();
  renderSales();
  renderExpenses();
  renderReports();
}

/* DASHBOARD */

function renderDashboard() {
  const data = DB.load();

  if ($("totalProducts")) {
    $("totalProducts").textContent = data.products.length;
  }

  if ($("totalStock")) {
    $("totalStock").textContent = data.products.reduce(
      (sum, product) => sum + Number(product.stock || 0), 0
    );
  }

  const todaySales = data.sales
    .filter(item => isToday(item.date))
    .reduce((sum, item) => sum + Number(item.total || 0), 0);

  const todayExpenses = data.expenses
    .filter(item => isToday(item.date))
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  if ($("todaySales")) $("todaySales").textContent = money(todaySales);
  if ($("todayExpenses")) $("todayExpenses").textContent = money(todayExpenses);

  if ($("recentActivity")) {
    const activities = [
      ...data.sales.map(item => ({
        text: `${item.productName} satışı`,
        date: item.date,
        amount: money(item.total)
      })),
      ...data.expenses.map(item => ({
        text: `${item.name} gideri`,
        date: item.date,
        amount: money(item.amount)
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

    $("recentActivity").innerHTML = activities.length
      ? activities.map(item => `
        <div class="activity-item">
          <span>${escapeHTML(item.text)}</span>
          <strong>${escapeHTML(item.amount)}</strong>
          <small>${new Date(item.date).toLocaleString("tr-TR")}</small>
        </div>
      `).join("")
      : "<p>Henüz işlem bulunmuyor.</p>";
  }
}

/* ÜRÜN FORMU */

window.openProductForm = function(id = null) {
  editingProductId = id;

  const form = $("productForm");
  if (!form) return;

  form.classList.remove("hidden");

  const product = id ? DB.getProduct(id) : null;

  const fields = {
    pName: product?.name || "",
    pCategory: product?.category || "Telefon",
    pBrand: product?.brand || "",
    pVariant: product?.variant || "",
    pImei: product?.imei || "",
    pBuy: product?.buyPrice ?? "",
    pSell: product?.sellPrice ?? "",
    pStock: product?.stock ?? ""
  };

  Object.entries(fields).forEach(([key, value]) => {
    if ($(key)) $(key).value = value;
  });

  updateProductFields();

  if (product && $("pModel")) {
    if (typeof loadPhoneModels === "function") loadPhoneModels();
    $("pModel").value = product.model || "";
  }
};

window.closeProductForm = function() {
  if ($("productForm")) $("productForm").classList.add("hidden");
  editingProductId = null;
};

function updateProductFields() {
  const isPhone = $("pCategory")?.value === "Telefon";

  ["pBrand", "pModel", "pImei"].forEach(id => {
    if ($(id)) $(id).disabled = !isPhone;
  });

  if (!isPhone) {
    if ($("pBrand")) $("pBrand").value = "";
    if ($("pModel")) $("pModel").value = "";
    if ($("pImei")) $("pImei").value = "";
  }
}

window.saveProduct = function() {
  const name = $("pName")?.value.trim();
  const category = $("pCategory")?.value || "Diğer";
  const buy = Number($("pBuy")?.value);
  const sell = Number($("pSell")?.value);
  const stock = Number($("pStock")?.value);

  if (!name) return alert("Ürün adı girin.");
  if (!Number.isFinite(buy) || buy < 0) return alert("Alış fiyatını kontrol edin.");
  if (!Number.isFinite(sell) || sell < 0) return alert("Satış fiyatını kontrol edin.");
  if (!Number.isInteger(stock) || stock < 0) return alert("Stok adedi tam sayı olmalı.");

  const product = {
    name,
    category,
    brand: $("pBrand")?.value || "",
    model: $("pModel")?.value || "",
    variant: $("pVariant")?.value.trim() || "",
    imei: $("pImei")?.value.trim() || "",
    buyPrice: buy,
    sellPrice: sell,
    stock
  };

  let success;

  if (editingProductId) {
    success = DB.updateProduct(editingProductId, product);
  } else {
    success = !!DB.addProduct(product);
  }

  if (!success) return alert("Ürün kaydedilemedi.");

  closeProductForm();
  renderAll();
};

/* ÜRÜNLER */

function renderProducts() {
  const data = DB.load();
  const rows = $("productRows");
  if (!rows) return;

  const query = ($("productSearch")?.value || "").toLocaleLowerCase("tr-TR");

  const products = data.products.filter(product =>
    [
      product.name, product.category, product.brand,
      product.model, product.imei, product.variant
    ].join(" ").toLocaleLowerCase("tr-TR").includes(query)
  );

  rows.innerHTML = products.length
    ? products.map(product => `
      <tr>
        <td><strong>${escapeHTML(product.name)}</strong></td>
        <td>${escapeHTML(product.category)}</td>
        <td>${escapeHTML(product.imei || "-")}</td>
        <td>${money(product.buyPrice)}</td>
        <td>${money(product.sellPrice)}</td>
        <td>${Number(product.stock || 0)}</td>
        <td>
          <button type="button" onclick="openProductForm('${escapeHTML(product.id)}')">Düzenle</button>
          <button type="button" onclick="removeProduct('${escapeHTML(product.id)}')">Sil</button>
        </td>
      </tr>
    `).join("")
    : '<tr><td colspan="7">Ürün bulunamadı.</td></tr>';
}

window.removeProduct = function(id) {
  if (!confirm("Bu ürünü silmek istediğinize emin misiniz?")) return;

  if (!DB.deleteProduct(id)) return alert("Ürün silinemedi.");

  renderAll();
};

/* SATIŞ */

function renderSaleOptions() {
  const select = $("saleProduct");
  if (!select) return;

  const previous = select.value;
  const products = DB.load().products;

  select.innerHTML = '<option value="">Ürün seçin</option>' +
    products.map(product => `
      <option value="${escapeHTML(product.id)}">
        ${escapeHTML(product.name)} — ${money(product.sellPrice)} (Stok: ${product.stock})
      </option>
    `).join("");

  if (products.some(product => String(product.id) === previous)) {
    select.value = previous;
  }

  updateSaleTotal();
}

function updateSaleTotal() {
  const product = DB.getProduct($("saleProduct")?.value);
  const quantity = Math.max(0, Number($("saleQuantity")?.value) || 0);

  if ($("saleTotal")) {
    $("saleTotal").textContent = product
      ? money(product.sellPrice * quantity)
      : money(0);
  }
}

window.makeSale = function() {
  const productId = $("saleProduct")?.value;
  const quantity = Number($("saleQuantity")?.value);
  const payment = $("payment")?.value || "Nakit";

  if (!productId) return alert("Önce ürün seçin.");

  const result = DB.addSale(productId, quantity, payment);

  if (!result.success) return alert(result.message);

  if ($("saleQuantity")) $("saleQuantity").value = 1;

  renderAll();
  alert("Satış başarıyla kaydedildi.");
};

function renderSales() {
  const target = $("salesHistory");
  if (!target) return;

  const sales = DB.getSales().slice().reverse();

  target.innerHTML = sales.length
    ? sales.map(sale => `
      <div class="history-item">
        <strong>${escapeHTML(sale.productName)}</strong>
        <span>${sale.quantity} adet</span>
        <strong>${money(sale.total)}</strong>
        <small>${escapeHTML(sale.payment)} · ${new Date(sale.date).toLocaleString("tr-TR")}</small>
      </div>
    `).join("")
    : "<p>Henüz satış yapılmadı.</p>";
}

/* GİDERLER */

window.addExpense = function() {
  const name = $("expenseName")?.value.trim();
  const category = $("expenseCategory")?.value || "Diğer";
  const amount = Number($("expenseAmount")?.value);

  const result = DB.addExpenseRecord(name, category, amount);

  if (!result.success) return alert(result.message);

  if ($("expenseName")) $("expenseName").value = "";
  if ($("expenseAmount")) $("expenseAmount").value = "";

  renderAll();
  alert("Gider kaydedildi.");
};

function renderExpenses() {
  const target = $("expenseHistory");
  if (!target) return;

  const expenses = DB.getExpenses().slice().reverse();

  target.innerHTML = expenses.length
    ? expenses.map(expense => `
      <div class="history-item">
        <strong>${escapeHTML(expense.name)}</strong>
        <span>${escapeHTML(expense.category)}</span>
        <strong>${money(expense.amount)}</strong>
        <small>${new Date(expense.date).toLocaleString("tr-TR")}</small>
        <button type="button" onclick="removeExpense('${escapeHTML(expense.id)}')">Sil</button>
      </div>
    `).join("")
    : "<p>Henüz gider eklenmedi.</p>";
}

window.removeExpense = function(id) {
  if (!confirm("Bu gider kaydını silmek istiyor musunuz?")) return;

  if (!DB.deleteExpense(id)) return alert("Gider silinemedi.");

  renderAll();
};

/* RAPORLAR */

function renderReports() {
  const data = DB.load();

  const sales = data.sales
    .reduce((sum, item) => sum + Number(item.total || 0), 0);

  const expenses = data.expenses
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const cost = data.sales
    .reduce((sum, item) => sum + Number(item.cost || 0), 0);

  const profit = sales - cost - expenses;

  if ($("reportSales")) $("reportSales").textContent = money(sales);
  if ($("reportExpenses")) $("reportExpenses").textContent = money(expenses);
  if ($("reportCost")) $("reportCost").textContent = money(cost);
  if ($("reportProfit")) $("reportProfit").textContent = money(profit);

  if ($("daySummary")) {
    const todaySales = data.sales
      .filter(item => isToday(item.date))
      .reduce((sum, item) => sum + Number(item.total || 0), 0);

    const todayExpenses = data.expenses
      .filter(item => isToday(item.date))
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const todayCost = data.sales
      .filter(item => isToday(item.date))
      .reduce((sum, item) => sum + Number(item.cost || 0), 0);

    $("daySummary").textContent =
      `Bugünkü satış: ${money(todaySales)} | ` +
      `Bugünkü gider: ${money(todayExpenses)} | ` +
      `Satılan ürün maliyeti: ${money(todayCost)} | ` +
      `Tahmini sonuç: ${money(todaySales - todayExpenses - todayCost)}`;
  }
}

window.finishDay = function() {
  const data = DB.load();

  const todaySales = data.sales
    .filter(item => isToday(item.date))
    .reduce((sum, item) => sum + Number(item.total || 0), 0);

  const todayExpenses = data.expenses
    .filter(item => isToday(item.date))
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const todayCost = data.sales
    .filter(item => isToday(item.date))
    .reduce((sum, item) => sum + Number(item.cost || 0), 0);

  const result = {
    sales: todaySales,
    expenses: todayExpenses,
    cost: todayCost,
    profit: todaySales - todayExpenses - todayCost
  };

  if (!confirm(
    "GÜN SONU\n\n" +
    "Satış: " + money(result.sales) + "\n" +
    "Gider: " + money(result.expenses) + "\n" +
    "Ürün maliyeti: " + money(result.cost) + "\n" +
    "Tahmini sonuç: " + money(result.profit) +
    "\n\nGün sonu kaydedilsin mi?"
  )) return;

  const latest = DB.load();
  const todayKey = new Date().toLocaleDateString("en-CA");

  if (latest.daySummaries.some(item => item.day === todayKey)) {
    return alert("Bugünün gün sonu zaten kaydedilmiş.");
  }

  latest.daySummaries.push({
    id: Date.now().toString(),
    day: todayKey,
    ...result,
    createdAt: new Date().toISOString()
  });

  if (!DB.save(latest)) return alert("Gün sonu kaydedilemedi.");

  alert("Gün sonu başarıyla kaydedildi.");
};

/* YEDEKLEME */

window.backupData = function() {
  const data = DB.load();
  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "rovastock-yedek-" +
    new Date().toISOString().slice(0, 10) + ".json";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
};

async function restoreBackup(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const content = await file.text();

    if (!confirm("Mevcut veriler yedek dosyasındaki verilerle değiştirilecek. Devam edilsin mi?")) {
      event.target.value = "";
      return;
    }

    if (!DB.import(content)) {
      alert("Yedek dosyası geçersiz veya yüklenemedi.");
    } else {
      alert("Yedek başarıyla geri yüklendi.");
      renderAll();
    }
  } catch (error) {
    alert("Dosya okunamadı.");
  }

  event.target.value = "";
}

/* GLOBAL YARDIMCI */

window.renderAll = renderAll;
window.updateSaleTotal = updateSaleTotal;
  
