// Utility functions and initialization

function showAlert(title, message, type = "info") {
  const modal = document.getElementById("alertModal");
  const icon = document.getElementById("alertIcon");
  const titleEl = document.getElementById("alertTitle");
  const messageEl = document.getElementById("alertMessage");
  const okButton = document.getElementById("alertOk");

  titleEl.textContent = title;
  messageEl.textContent = message;

  // Set icon and colors based on type
  if (type === "success") {
    icon.className =
      "mx-auto mb-4 w-12 h-12 rounded-full flex items-center justify-center bg-green-100 text-green-600";
    icon.innerHTML =
      '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>';
  } else if (type === "error") {
    icon.className =
      "mx-auto mb-4 w-12 h-12 rounded-full flex items-center justify-center bg-red-100 text-red-600";
    icon.innerHTML =
      '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>';
  } else {
    icon.className =
      "mx-auto mb-4 w-12 h-12 rounded-full flex items-center justify-center bg-blue-100 text-blue-600";
    icon.innerHTML =
      '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>';
  }

  modal.classList.remove("hidden");
  modal.classList.add("flex");

  okButton.onclick = function () {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  };
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

function initializeApp() {
  // Initialize default admin if not exists
  if (!localStorage.getItem("adminCreated")) {
    const admin = {
      userId: "admin",
      password: "admin123",
      role: "admin",
      name: "Admin",
    };
    localStorage.setItem("admin", JSON.stringify(admin));
    localStorage.setItem("adminCreated", "true");
  }

  // Initialize sample menu items if not exists
  if (!localStorage.getItem("menuItems")) {
    const sampleMenu = [
      {
        foodId: "F001",
        name: "Vegetable Biryani",
        category: "Main Course",
        price: 120,
        available: true,
      },
      {
        foodId: "F002",
        name: "Chicken Curry",
        category: "Main Course",
        price: 150,
        available: true,
      },
      {
        foodId: "F003",
        name: "Masala Dosa",
        category: "South Indian",
        price: 80,
        available: true,
      },
      {
        foodId: "F004",
        name: "Samosa",
        category: "Snacks",
        price: 25,
        available: true,
      },
      {
        foodId: "F005",
        name: "Tea",
        category: "Beverages",
        price: 15,
        available: true,
      },
      {
        foodId: "F006",
        name: "Coffee",
        category: "Beverages",
        price: 20,
        available: true,
      },
      {
        foodId: "F007",
        name: "Paneer Butter Masala",
        category: "Main Course",
        price: 140,
        available: true,
      },
      {
        foodId: "F008",
        name: "Idli Sambhar",
        category: "South Indian",
        price: 60,
        available: true,
      },
    ];
    localStorage.setItem("menuItems", JSON.stringify(sampleMenu));
  }
}

// Load data functions
function getMenuItems() {
  return JSON.parse(localStorage.getItem("menuItems") || "[]");
}

function saveMenuItems(items) {
  localStorage.setItem("menuItems", JSON.stringify(items));
}

function getOrders() {
  return JSON.parse(localStorage.getItem("orders") || "[]");
}

function saveOrders(orders) {
  localStorage.setItem("orders", JSON.stringify(orders));
}

function getCustomers() {
  return JSON.parse(localStorage.getItem("customers") || "[]");
}

function saveCustomers(customers) {
  localStorage.setItem("customers", JSON.stringify(customers));
}
