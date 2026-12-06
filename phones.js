
window.PHONE_CATALOG = {
  "Apple": [
    "iPhone 17 Pro Max",
    "iPhone 17 Pro",
    "iPhone 17",
    "iPhone 16 Pro Max",
    "iPhone 16 Pro",
    "iPhone 16 Plus",
    "iPhone 16",
    "iPhone 15 Pro Max",
    "iPhone 15 Pro",
    "iPhone 15 Plus",
    "iPhone 15",
    "iPhone 14 Pro Max",
    "iPhone 14 Pro",
    "iPhone 14 Plus",
    "iPhone 14",
    "iPhone 13 Pro Max",
    "iPhone 13 Pro",
    "iPhone 13",
    "iPhone 13 mini",
    "iPhone 12",
    "iPhone 11"
  ],

  "Samsung": [
    "Galaxy S26 Ultra",
    "Galaxy S26+",
    "Galaxy S26",
    "Galaxy S25 Ultra",
    "Galaxy S25+",
    "Galaxy S25",
    "Galaxy S24 Ultra",
    "Galaxy S24+",
    "Galaxy S24",
    "Galaxy S23 Ultra",
    "Galaxy S23",
    "Galaxy Z Fold7",
    "Galaxy Z Flip7",
    "Galaxy A56",
    "Galaxy A36",
    "Galaxy A26",
    "Galaxy A16",
    "Galaxy A15"
  ],

  "Xiaomi": [
    "Xiaomi 17 Ultra",
    "Xiaomi 17 Pro",
    "Xiaomi 17",
    "Xiaomi 15 Ultra",
    "Xiaomi 15",
    "Xiaomi 14 Ultra",
    "Xiaomi 14",
    "Redmi Note 15 Pro+",
    "Redmi Note 15 Pro",
    "Redmi Note 15",
    "Redmi Note 14 Pro+",
    "Redmi Note 14 Pro",
    "Redmi Note 14",
    "Redmi 15",
    "Redmi 14C"
  ],

  "POCO": [
    "POCO F8 Ultra",
    "POCO F8 Pro",
    "POCO F7 Ultra",
    "POCO F7 Pro",
    "POCO F7",
    "POCO X7 Pro",
    "POCO X7",
    "POCO M7 Pro",
    "POCO M7",
    "POCO C75"
  ],

  "OPPO": [
    "Find X9 Pro",
    "Find X9",
    "Reno15 Pro",
    "Reno15",
    "Reno14 Pro",
    "Reno14",
    "Reno13 Pro",
    "Reno13",
    "Reno12 Pro",
    "Reno12",
    "A6 Pro",
    "A5 Pro",
    "A5",
    "A3"
  ],

  "HONOR": [
    "Magic8 Pro",
    "Magic8",
    "Magic7 Pro",
    "Magic7",
    "200 Pro",
    "200",
    "X9c",
    "X8c",
    "X7c"
  ],

  "Huawei": [
    "Pura 80 Pro",
    "Pura 80",
    "Pura 70 Pro",
    "Pura 70",
    "Mate 70 Pro",
    "Mate 60 Pro",
    "Nova 13 Pro",
    "Nova 12"
  ],

  "Motorola": [
    "Edge 60 Pro",
    "Edge 60",
    "Edge 50 Ultra",
    "Edge 50 Pro",
    "Moto G86",
    "Moto G75",
    "Moto G55",
    "Moto G35"
  ],

  "Realme": [
    "GT 7 Pro",
    "GT 7",
    "GT 6",
    "14 Pro+",
    "14 Pro",
    "14",
    "13 Pro+",
    "13 Pro",
    "C75",
    "C65"
  ],

  "Vivo": [
    "X200 Pro",
    "X200",
    "V50",
    "V40",
    "V40 Lite",
    "Y200",
    "Y100"
  ],

  "OnePlus": [
    "OnePlus 13",
    "OnePlus 13R",
    "OnePlus 12",
    "OnePlus 12R",
    "Nord 5",
    "Nord 4",
    "Nord CE4"
  ]
};

function loadPhoneBrands() {
  const brandSelect = document.getElementById("pBrand");
  const modelSelect = document.getElementById("pModel");

  if (!brandSelect || !modelSelect) return;

  brandSelect.innerHTML = '<option value="">Marka seçin</option>';

  Object.keys(window.PHONE_CATALOG).forEach(brand => {
    const option = document.createElement("option");
    option.value = brand;
    option.textContent = brand;
    brandSelect.appendChild(option);
  });

  brandSelect.addEventListener("change", loadPhoneModels);
  modelSelect.addEventListener("change", updatePhoneName);
}

function loadPhoneModels() {
  const brand = document.getElementById("pBrand").value;
  const modelSelect = document.getElementById("pModel");
  const nameInput = document.getElementById("pName");

  modelSelect.innerHTML = '<option value="">Model seçin</option>';

  const models = window.PHONE_CATALOG[brand] || [];

  models.forEach(model => {
    const option = document.createElement("option");
    option.value = model;
    option.textContent = model;
    modelSelect.appendChild(option);
  });

  if (nameInput) nameInput.value = "";
}

function updatePhoneName() {
  const model = document.getElementById("pModel").value;
  const nameInput = document.getElementById("pName");

  if (nameInput && model) {
    nameInput.value = model;
  }
}

document.addEventListener("DOMContentLoaded", loadPhoneBrands);
    
