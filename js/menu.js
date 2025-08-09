// Menu management functions

function displayMenu(menuItems = null, containerId = "menuContainer") {
  const items = menuItems || getMenuItems();
  const container = document.getElementById(containerId);

  if (!container) return;

  if (items.length === 0) {
    container.innerHTML =
      '<div class="text-center py-8 text-gray-500">No menu items found</div>';
    return;
  }

  container.innerHTML = items
    .map((item) => {
      const availableClass = item.available
        ? "bg-green-100 text-green-800"
        : "bg-red-100 text-red-800";
      const availableText = item.available ? "Available" : "Not Available";

      return `
            <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="text-lg font-semibold text-gray-800">${
                      item.name
                    }</h3>
                    <span class="px-2 py-1 rounded-full text-xs ${availableClass}">
                        ${availableText}
                    </span>
                </div>
                <p class="text-gray-600 text-sm mb-2">Food ID: ${
                  item.foodId
                }</p>
                <p class="text-gray-600 text-sm mb-2">Category: ${
                  item.category
                }</p>
                <p class="text-xl font-bold text-primary mb-4">₹${
                  item.price
                }</p>
                
                ${
                  window.location.pathname.includes("manage-menu.html")
                    ? `
                    <div class="flex space-x-2">
                        <button onclick="editMenuItem('${item.foodId}')" 
                                class="flex-1 bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors duration-300">
                            Edit
                        </button>
                        <button onclick="deleteMenuItem('${item.foodId}')" 
                                class="flex-1 bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors duration-300">
                            Delete
                        </button>
                    </div>
                `
                    : window.location.pathname.includes("place-order.html") &&
                      item.available
                    ? `
                    <div class="flex items-center space-x-2">
                        <input type="checkbox" id="item_${item.foodId}" name="selectedItems" value="${item.foodId}" 
                               class="w-4 h-4 text-primary focus:ring-primary">
                        <label for="item_${item.foodId}" class="text-sm text-gray-700">Select</label>
                        <input type="number" id="qty_${item.foodId}" min="1" max="10" value="1" 
                               class="w-16 px-2 py-1 border border-gray-300 rounded-md text-sm">
                    </div>
                `
                    : ""
                }
            </div>
        `;
    })
    .join("");
}

function searchMenu() {
  const searchTerm = document
    .getElementById("searchInput")
    .value.toLowerCase()
    .trim();
  const menuItems = getMenuItems();

  const filteredItems = menuItems.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm) ||
      item.category.toLowerCase().includes(searchTerm)
  );

  displayMenu(filteredItems);
}

function addMenuItem() {
  const form = document.getElementById("addMenuForm");
  const formData = new FormData(form);

  const foodId = formData.get("foodId").trim();
  const name = formData.get("name").trim();
  const category = formData.get("category").trim();
  const price = parseFloat(formData.get("price"));
  const available = formData.get("available") === "true";

  // Validation
  if (!foodId || !name || !category || isNaN(price) || price <= 0) {
    showAlert("Error", "Please fill all fields with valid data!", "error");
    return;
  }

  const menuItems = getMenuItems();

  // Check if food ID already exists
  if (menuItems.some((item) => item.foodId === foodId)) {
    showAlert("Error", "Food ID already exists!", "error");
    return;
  }

  const newItem = {
    foodId,
    name,
    category,
    price,
    available,
  };

  menuItems.push(newItem);
  saveMenuItems(menuItems);

  showAlert("Success", "Menu item added successfully!", "success");
  form.reset();
  displayMenu();
}

function editMenuItem(foodId) {
  const menuItems = getMenuItems();
  const item = menuItems.find((item) => item.foodId === foodId);

  if (!item) {
    showAlert("Error", "Menu item not found!", "error");
    return;
  }

  // Fill the form with current values
  document.getElementById("foodId").value = item.foodId;
  document.getElementById("name").value = item.name;
  document.getElementById("category").value = item.category;
  document.getElementById("price").value = item.price;
  document.getElementById("available").value = item.available.toString();

  // Make food ID readonly for editing
  document.getElementById("foodId").readOnly = true;

  // Change button text and function
  const submitBtn = document.querySelector(
    '#addMenuForm button[type="submit"]'
  );
  submitBtn.textContent = "Update Item";

  // Change form submit handler
  const form = document.getElementById("addMenuForm");
  form.onsubmit = function (e) {
    e.preventDefault();
    updateMenuItem(foodId);
  };
}

function updateMenuItem(originalFoodId) {
  const form = document.getElementById("addMenuForm");
  const formData = new FormData(form);

  const foodId = formData.get("foodId").trim();
  const name = formData.get("name").trim();
  const category = formData.get("category").trim();
  const price = parseFloat(formData.get("price"));
  const available = formData.get("available") === "true";

  // Validation
  if (!foodId || !name || !category || isNaN(price) || price <= 0) {
    showAlert("Error", "Please fill all fields with valid data!", "error");
    return;
  }

  const menuItems = getMenuItems();
  const itemIndex = menuItems.findIndex(
    (item) => item.foodId === originalFoodId
  );

  if (itemIndex === -1) {
    showAlert("Error", "Menu item not found!", "error");
    return;
  }

  // Update the item
  menuItems[itemIndex] = {
    foodId,
    name,
    category,
    price,
    available,
  };

  saveMenuItems(menuItems);

  showAlert("Success", "Menu item updated successfully!", "success");

  // Reset form and button
  form.reset();
  document.getElementById("foodId").readOnly = false;
  const submitBtn = document.querySelector(
    '#addMenuForm button[type="submit"]'
  );
  submitBtn.textContent = "Add Item";

  // Reset form submit handler
  form.onsubmit = function (e) {
    e.preventDefault();
    addMenuItem();
  };

  displayMenu();
}

function deleteMenuItem(foodId) {
  if (!confirm("Are you sure you want to delete this menu item?")) {
    return;
  }

  const menuItems = getMenuItems();
  const filteredItems = menuItems.filter((item) => item.foodId !== foodId);

  saveMenuItems(filteredItems);
  showAlert("Success", "Menu item deleted successfully!", "success");
  displayMenu();
}
