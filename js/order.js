// Order management functions

function placeOrder() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = "index.html";
    return;
  }

  const selectedItems = document.querySelectorAll(
    'input[name="selectedItems"]:checked'
  );

  if (selectedItems.length === 0) {
    showAlert("Error", "Please select at least one item!", "error");
    return;
  }

  const menuItems = getMenuItems();
  const orderItems = [];
  let totalAmount = 0;

  selectedItems.forEach((checkbox) => {
    const foodId = checkbox.value;
    const quantity = parseInt(document.getElementById(`qty_${foodId}`).value);
    const menuItem = menuItems.find((item) => item.foodId === foodId);

    if (menuItem && quantity > 0) {
      const itemTotal = menuItem.price * quantity;
      orderItems.push({
        foodId: menuItem.foodId,
        name: menuItem.name,
        price: menuItem.price,
        quantity: quantity,
        itemTotal: itemTotal,
      });
      totalAmount += itemTotal;
    }
  });

  if (orderItems.length === 0) {
    showAlert("Error", "No valid items selected!", "error");
    return;
  }

  const order = {
    orderId: "ORD" + generateId(),
    customerId: currentUser.userId,
    customerName: currentUser.name,
    items: orderItems,
    totalAmount: totalAmount,
    status: "Pending Payment",
    orderDate: new Date().toISOString(),
  };

  // Store order in session for payment processing
  sessionStorage.setItem("pendingOrder", JSON.stringify(order));

  showAlert(
    "Success",
    `Order created successfully! Redirecting to payment...`,
    "success"
  );

  // Reset form
  selectedItems.forEach((checkbox) => {
    checkbox.checked = false;
    const qtyInput = document.getElementById(`qty_${checkbox.value}`);
    if (qtyInput) qtyInput.value = 1;
  });

  updateOrderSummary();

  // Redirect to payment page
  setTimeout(() => {
    window.location.href = "payment.html";
  }, 2000);
}

function updateOrderSummary() {
  const selectedItems = document.querySelectorAll(
    'input[name="selectedItems"]:checked'
  );
  const summaryContainer = document.getElementById("orderSummary");

  if (!summaryContainer) return;

  if (selectedItems.length === 0) {
    summaryContainer.innerHTML =
      '<p class="text-gray-500">No items selected</p>';
    return;
  }

  const menuItems = getMenuItems();
  let totalAmount = 0;
  let summaryHTML = '<h4 class="font-semibold mb-2">Order Summary:</h4>';

  selectedItems.forEach((checkbox) => {
    const foodId = checkbox.value;
    const quantity = parseInt(document.getElementById(`qty_${foodId}`).value);
    const menuItem = menuItems.find((item) => item.foodId === foodId);

    if (menuItem && quantity > 0) {
      const itemTotal = menuItem.price * quantity;
      totalAmount += itemTotal;
      summaryHTML += `
                <div class="flex justify-between text-sm mb-1">
                    <span>${menuItem.name} x ${quantity}</span>
                    <span>₹${itemTotal.toFixed(2)}</span>
                </div>
            `;
    }
  });

  summaryHTML += `
        <div class="border-t pt-2 mt-2">
            <div class="flex justify-between font-semibold">
                <span>Total Amount:</span>
                <span>₹${totalAmount.toFixed(2)}</span>
            </div>
        </div>
    `;

  summaryContainer.innerHTML = summaryHTML;
}

function displayOrderHistory() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const orders = getOrdersForUser(currentUser.userId);
  const container = document.getElementById("orderHistoryContainer");

  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML =
      '<div class="text-center py-8 text-gray-500">No orders found</div>';
    return;
  }

  container.innerHTML = orders
    .map((order) => {
      let statusClass = "text-gray-600 bg-gray-100";
      if (order.status === "Pending Payment") {
        statusClass = "text-red-600 bg-red-100";
      } else if (order.status === "Paid" || order.status === "Pending") {
        statusClass = "text-yellow-600 bg-yellow-100";
      } else if (order.status === "Delivered") {
        statusClass = "text-green-600 bg-green-100";
      }

      return `
            <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="text-lg font-semibold text-gray-800">Order #${
                          order.orderId
                        }</h3>
                        <p class="text-gray-600 text-sm">${new Date(
                          order.orderDate
                        ).toLocaleDateString()} at ${new Date(
        order.orderDate
      ).toLocaleTimeString()}</p>
                    </div>
                    <span class="px-3 py-1 rounded-full text-sm ${statusClass}">
                        ${order.status}
                    </span>
                </div>
                
                <div class="mb-4">
                    <h4 class="font-semibold text-gray-700 mb-2">Items:</h4>
                    ${order.items
                      .map(
                        (item) => `
                        <div class="flex justify-between text-sm mb-1">
                            <span>${item.name} x ${item.quantity}</span>
                            <span>₹${item.itemTotal.toFixed(2)}</span>
                        </div>
                    `
                      )
                      .join("")}
                </div>
                
                <div class="border-t pt-3">
                    <div class="flex justify-between font-semibold">
                        <span>Total Amount:</span>
                        <span class="text-primary">₹${(
                          order.finalAmount || order.totalAmount
                        ).toFixed(2)}</span>
                    </div>
                    ${
                      order.status === "Delivered" && order.paymentInfo
                        ? `
                        <div class="mt-3">
                            <button onclick="viewInvoice('${order.orderId}')" 
                                    class="w-full bg-secondary text-white px-4 py-2 rounded-md hover:bg-teal-600 transition-colors duration-300 text-sm">
                                View Invoice
                            </button>
                        </div>
                    `
                        : ""
                    }
                </div>
            </div>
        `;
    })
    .join("");
}

function displayAllOrders() {
  const orders = getAllOrders();
  const container = document.getElementById("allOrdersContainer");

  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML =
      '<div class="text-center py-8 text-gray-500">No orders found</div>';
    return;
  }

  container.innerHTML = orders
    .map((order) => {
      let statusClass = "text-gray-600 bg-gray-100";
      if (order.status === "Pending Payment") {
        statusClass = "text-red-600 bg-red-100";
      } else if (order.status === "Paid" || order.status === "Pending") {
        statusClass = "text-yellow-600 bg-yellow-100";
      } else if (order.status === "Delivered") {
        statusClass = "text-green-600 bg-green-100";
      }

      return `
            <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
                <div class="grid md:grid-cols-4 gap-4 items-start">
                    <div>
                        <h3 class="font-semibold text-gray-800">Order #${
                          order.orderId
                        }</h3>
                        <p class="text-sm text-gray-600">${new Date(
                          order.orderDate
                        ).toLocaleDateString()}</p>
                    </div>
                    
                    <div>
                        <p class="font-semibold text-gray-700">Customer:</p>
                        <p class="text-sm text-gray-600">${
                          order.customerName
                        }</p>
                        <p class="text-sm text-gray-500">ID: ${
                          order.customerId
                        }</p>
                    </div>
                    
                    <div>
                        <p class="font-semibold text-gray-700">Items:</p>
                        ${order.items
                          .map(
                            (item) => `
                            <p class="text-sm text-gray-600">${item.name} x ${item.quantity}</p>
                        `
                          )
                          .join("")}
                        <p class="font-semibold text-primary mt-2">Total: ₹${(
                          order.finalAmount || order.totalAmount
                        ).toFixed(2)}</p>
                    </div>
                    
                    <div>
                        <p class="font-semibold text-gray-700 mb-2">Status:</p>
                        <span class="px-3 py-1 rounded-full text-sm ${statusClass} mb-2 inline-block">
                            ${order.status}
                        </span>
                        ${
                          order.status === "Paid" || order.status === "Pending"
                            ? `
                            <button onclick="updateOrderStatus('${order.orderId}', 'Delivered')" 
                                    class="block w-full bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition-colors duration-300 text-sm">
                                Mark as Delivered
                            </button>
                        `
                            : ""
                        }
                    </div>
                </div>
            </div>
        `;
    })
    .join("");
}

function updateOrderStatus(orderId, newStatus) {
  const orders = getAllOrders();
  const orderIndex = orders.findIndex((order) => order.orderId === orderId);

  if (orderIndex === -1) {
    showAlert("Error", "Order not found!", "error");
    return;
  }

  orders[orderIndex].status = newStatus;
  saveOrders(orders);

  showAlert("Success", `Order ${orderId} marked as ${newStatus}!`, "success");
  displayAllOrders();
}

function getOrdersForUser(userId) {
  const orders = getAllOrders();
  return orders.filter((order) => order.customerId === userId).reverse();
}

function getAllOrders() {
  return getOrders();
}

function viewInvoice(orderId) {
  const orders = getAllOrders();
  const order = orders.find((o) => o.orderId === orderId);

  if (order && order.paymentInfo) {
    sessionStorage.setItem("completedOrder", JSON.stringify(order));
    window.location.href = "invoice.html";
  } else {
    showAlert("Error", "Invoice not available for this order!", "error");
  }
}

// Setup event listeners for order form
document.addEventListener("DOMContentLoaded", function () {
  if (window.location.pathname.includes("place-order.html")) {
    // Add event listeners to checkboxes and quantity inputs
    document.addEventListener("change", function (e) {
      if (e.target.name === "selectedItems" || e.target.type === "number") {
        updateOrderSummary();
      }
    });
  }
});
