// Invoice generation functions

function loadInvoiceData() {
  const completedOrder = JSON.parse(sessionStorage.getItem("completedOrder"));

  if (!completedOrder) {
    showAlert("Error", "No invoice data found!", "error");
    setTimeout(() => {
      window.location.href = "customer-dashboard.html";
    }, 2000);
    return;
  }

  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = "index.html";
    return;
  }

  // Set invoice header details
  document.getElementById("invoiceNumber").textContent =
    "INV" + completedOrder.orderId.substring(3);
  document.getElementById("invoiceDate").textContent = new Date(
    completedOrder.orderDate
  ).toLocaleDateString();
  document.getElementById("orderNumber").textContent = completedOrder.orderId;

  // Set customer details
  const customerDetailsHTML = `
        <p class="font-semibold">${currentUser.name}</p>
        <p>User ID: ${currentUser.userId}</p>
        <p>Email: ${currentUser.email}</p>
        <p>Phone: ${currentUser.phone}</p>
        <p>Address: ${currentUser.address}</p>
    `;
  document.getElementById("customerDetails").innerHTML = customerDetailsHTML;

  // Set payment details
  const paymentInfo = completedOrder.paymentInfo;
  let paymentDetailsHTML = `
        <p>Payment ID: ${paymentInfo.paymentId}</p>
        <p>Method: ${getPaymentMethodName(paymentInfo.method)}</p>
        <p>Status: <span class="text-green-600 font-semibold">${
          paymentInfo.status
        }</span></p>
        <p>Date: ${new Date(
          paymentInfo.transactionDate
        ).toLocaleDateString()}</p>
    `;

  if (paymentInfo.cardLast4) {
    paymentDetailsHTML += `<p>Card: **** **** **** ${paymentInfo.cardLast4}</p>`;
  } else if (paymentInfo.upiId) {
    paymentDetailsHTML += `<p>UPI ID: ${paymentInfo.upiId}</p>`;
  } else if (paymentInfo.bankName) {
    paymentDetailsHTML += `<p>Bank: ${paymentInfo.bankName}</p>`;
  }

  document.getElementById("paymentDetails").innerHTML = paymentDetailsHTML;

  // Set invoice items
  let itemsHTML = "";
  let subtotal = 0;

  completedOrder.items.forEach((item) => {
    itemsHTML += `
            <tr>
                <td class="border border-gray-300 px-4 py-2">${item.name}</td>
                <td class="border border-gray-300 px-4 py-2 text-center">${
                  item.quantity
                }</td>
                <td class="border border-gray-300 px-4 py-2 text-right">₹${item.price.toFixed(
                  2
                )}</td>
                <td class="border border-gray-300 px-4 py-2 text-right">₹${item.itemTotal.toFixed(
                  2
                )}</td>
            </tr>
        `;
    subtotal += item.itemTotal;
  });

  document.getElementById("invoiceItems").innerHTML = itemsHTML;

  // Set totals
  const tax = completedOrder.tax || 0;
  const total = completedOrder.finalAmount || completedOrder.totalAmount;

  document.getElementById("subtotal").textContent = `₹${subtotal.toFixed(2)}`;
  document.getElementById("taxAmount").textContent = `₹${tax.toFixed(2)}`;
  document.getElementById("totalAmount").textContent = `₹${total.toFixed(2)}`;
}

function getPaymentMethodName(method) {
  const methods = {
    card: "Credit/Debit Card",
    upi: "UPI",
    netbanking: "Net Banking",
    cash: "Cash on Delivery",
  };
  return methods[method] || method;
}

function downloadInvoice() {
  // Create a new window for printing
  const printWindow = window.open("", "_blank");
  const invoiceContent = document.getElementById("invoiceContainer").innerHTML;

  const printHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Invoice - ${
              document.getElementById("invoiceNumber").textContent
            }</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
                body { font-family: Arial, sans-serif; }
                @media print {
                    body { margin: 0; padding: 20px; }
                }
            </style>
        </head>
        <body>
            <div class="max-w-4xl mx-auto bg-white p-8">
                ${invoiceContent}
            </div>
            <script>
                window.onload = function() {
                    window.print();
                    setTimeout(function() {
                        window.close();
                    }, 1000);
                };
            </script>
        </body>
        </html>
    `;

  printWindow.document.write(printHTML);
  printWindow.document.close();
}

// Alternative PDF download using browser's print to PDF
function generatePDF() {
  const originalTitle = document.title;
  document.title = `Invoice-${
    document.getElementById("invoiceNumber").textContent
  }`;

  // Hide non-printable elements
  const noPrintElements = document.querySelectorAll(".no-print");
  noPrintElements.forEach((el) => (el.style.display = "none"));

  // Trigger print dialog
  window.print();

  // Restore elements after print
  setTimeout(() => {
    noPrintElements.forEach((el) => (el.style.display = ""));
    document.title = originalTitle;
  }, 1000);
}
