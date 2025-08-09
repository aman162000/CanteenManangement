// Payment processing functions

function loadOrderSummary() {
  const pendingOrder = JSON.parse(sessionStorage.getItem("pendingOrder"));

  if (!pendingOrder) {
    showAlert("Error", "No pending order found!", "error");
    setTimeout(() => {
      window.location.href = "place-order.html";
    }, 2000);
    return;
  }

  const summaryContainer = document.getElementById("orderSummary");
  const totalAmountEl = document.getElementById("totalAmount");

  let summaryHTML = "";
  let totalAmount = 0;

  pendingOrder.items.forEach((item) => {
    summaryHTML += `
            <div class="flex justify-between items-center py-2 border-b border-gray-200">
                <div>
                    <h4 class="font-medium text-gray-800">${item.name}</h4>
                    <p class="text-sm text-gray-600">₹${item.price.toFixed(
                      2
                    )} x ${item.quantity}</p>
                </div>
                <span class="font-semibold text-gray-800">₹${item.itemTotal.toFixed(
                  2
                )}</span>
            </div>
        `;
    totalAmount += item.itemTotal;
  });

  // Add tax (5%)
  const tax = totalAmount * 0.05;
  const finalAmount = totalAmount + tax;

  summaryHTML += `
        <div class="mt-4 space-y-2">
            <div class="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>₹${totalAmount.toFixed(2)}</span>
            </div>
            <div class="flex justify-between text-sm">
                <span>Tax (5%):</span>
                <span>₹${tax.toFixed(2)}</span>
            </div>
        </div>
    `;

  summaryContainer.innerHTML = summaryHTML;
  totalAmountEl.textContent = `₹${finalAmount.toFixed(2)}`;

  // Store final amount for payment processing
  pendingOrder.tax = tax;
  pendingOrder.finalAmount = finalAmount;
  sessionStorage.setItem("pendingOrder", JSON.stringify(pendingOrder));
}

function showPaymentFields(method) {
  // Hide all payment fields
  document.getElementById("cardFields").classList.add("hidden");
  document.getElementById("upiFields").classList.add("hidden");
  document.getElementById("netbankingFields").classList.add("hidden");

  // Show relevant fields based on payment method
  switch (method) {
    case "card":
      document.getElementById("cardFields").classList.remove("hidden");
      break;
    case "upi":
      document.getElementById("upiFields").classList.remove("hidden");
      break;
    case "netbanking":
      document.getElementById("netbankingFields").classList.remove("hidden");
      break;
    case "cash":
      // No additional fields needed for cash
      break;
  }
}

function processPayment() {
  const paymentMethod = document.getElementById("paymentMethod").value;

  if (!paymentMethod) {
    showAlert("Error", "Please select a payment method!", "error");
    return;
  }

  // Validate payment method specific fields
  if (!validatePaymentFields(paymentMethod)) {
    return;
  }

  const pendingOrder = JSON.parse(sessionStorage.getItem("pendingOrder"));
  if (!pendingOrder) {
    showAlert("Error", "No pending order found!", "error");
    return;
  }

  // Simulate payment processing
  showAlert("Processing", "Processing your payment...", "info");

  setTimeout(() => {
    // Create payment record
    const payment = {
      paymentId: "PAY" + generateId(),
      orderId: pendingOrder.orderId,
      amount: pendingOrder.finalAmount,
      method: paymentMethod,
      status: "Completed",
      transactionDate: new Date().toISOString(),
      ...getPaymentMethodDetails(paymentMethod),
    };

    // Update order with payment info
    pendingOrder.paymentInfo = payment;
    pendingOrder.status = "Paid";

    // Save order to orders list
    const orders = getOrders();
    orders.push(pendingOrder);
    saveOrders(orders);

    // Store payment info for invoice
    sessionStorage.setItem("completedOrder", JSON.stringify(pendingOrder));
    sessionStorage.removeItem("pendingOrder");

    showAlert("Success", "Payment completed successfully!", "success");

    setTimeout(() => {
      window.location.href = "invoice.html";
    }, 2000);
  }, 2000);
}

function validatePaymentFields(method) {
  switch (method) {
    case "card":
      const cardNumber = document.getElementById("cardNumber").value.trim();
      const expiryDate = document.getElementById("expiryDate").value.trim();
      const cvv = document.getElementById("cvv").value.trim();
      const cardName = document.getElementById("cardName").value.trim();

      if (!cardNumber || !expiryDate || !cvv || !cardName) {
        showAlert("Error", "Please fill all card details!", "error");
        return false;
      }

      if (cardNumber.replace(/\s/g, "").length !== 16) {
        showAlert(
          "Error",
          "Please enter a valid 16-digit card number!",
          "error"
        );
        return false;
      }

      if (cvv.length !== 3) {
        showAlert("Error", "Please enter a valid 3-digit CVV!", "error");
        return false;
      }

      break;

    case "upi":
      const upiId = document.getElementById("upiId").value.trim();
      if (!upiId || !upiId.includes("@")) {
        showAlert("Error", "Please enter a valid UPI ID!", "error");
        return false;
      }
      break;

    case "netbanking":
      const bankName = document.getElementById("bankName").value;
      if (!bankName) {
        showAlert("Error", "Please select a bank!", "error");
        return false;
      }
      break;
  }

  return true;
}

function getPaymentMethodDetails(method) {
  const details = { method };

  switch (method) {
    case "card":
      const cardNumber = document.getElementById("cardNumber").value.trim();
      details.cardLast4 = cardNumber.slice(-4);
      details.cardName = document.getElementById("cardName").value.trim();
      break;

    case "upi":
      details.upiId = document.getElementById("upiId").value.trim();
      break;

    case "netbanking":
      details.bankName = document.getElementById("bankName").value;
      break;

    case "cash":
      details.note = "Cash on Delivery";
      break;
  }

  return details;
}

// Format card number input
document.addEventListener("DOMContentLoaded", function () {
  const cardNumberInput = document.getElementById("cardNumber");
  if (cardNumberInput) {
    cardNumberInput.addEventListener("input", function (e) {
      let value = e.target.value.replace(/\s/g, "").replace(/[^0-9]/gi, "");
      let formattedValue = value.match(/.{1,4}/g)?.join(" ") || value;
      e.target.value = formattedValue;
    });
  }

  const expiryInput = document.getElementById("expiryDate");
  if (expiryInput) {
    expiryInput.addEventListener("input", function (e) {
      let value = e.target.value.replace(/\D/g, "");
      if (value.length >= 2) {
        value = value.substring(0, 2) + "/" + value.substring(2, 4);
      }
      e.target.value = value;
    });
  }

  const cvvInput = document.getElementById("cvv");
  if (cvvInput) {
    cvvInput.addEventListener("input", function (e) {
      e.target.value = e.target.value.replace(/\D/g, "").substring(0, 3);
    });
  }
});
