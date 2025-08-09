// Authentication functions

function registerCustomer() {
  const form = document.getElementById("registerForm");
  const formData = new FormData(form);

  // Get form values
  const userId = formData.get("userId").trim();
  const name = formData.get("name").trim();
  const email = formData.get("email").trim();
  const address = formData.get("address").trim();
  const phone = formData.get("phone").trim();
  const password = formData.get("password");
  const confirmPassword = formData.get("confirmPassword");

  // Validation
  if (
    !userId ||
    !name ||
    !email ||
    !address ||
    !phone ||
    !password ||
    !confirmPassword
  ) {
    showAlert("Error", "All fields are required!", "error");
    return;
  }

  if (password !== confirmPassword) {
    showAlert("Error", "Passwords do not match!", "error");
    return;
  }

  if (password.length < 6) {
    showAlert("Error", "Password must be at least 6 characters long!", "error");
    return;
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showAlert("Error", "Please enter a valid email address!", "error");
    return;
  }

  // Phone validation
  const phoneRegex = /^[0-9]{10}$/;
  if (!phoneRegex.test(phone)) {
    showAlert("Error", "Please enter a valid 10-digit phone number!", "error");
    return;
  }

  // Check if user already exists
  const customers = getCustomers();
  if (customers.some((customer) => customer.userId === userId)) {
    showAlert("Error", "User ID already exists!", "error");
    return;
  }

  if (customers.some((customer) => customer.email === email)) {
    showAlert("Error", "Email already registered!", "error");
    return;
  }

  // Create new customer
  const newCustomer = {
    userId,
    name,
    email,
    address,
    phone,
    password,
    role: "customer",
    registrationDate: new Date().toISOString(),
  };

  customers.push(newCustomer);
  saveCustomers(customers);

  showAlert(
    "Success",
    "Registration successful! You can now login.",
    "success"
  );

  // Reset form
  form.reset();

  // Redirect to login after a delay
  setTimeout(() => {
    window.location.href = "login.html?role=customer";
  }, 2000);
}

function loginUser(role) {
  const userId = document.getElementById("userId").value.trim();
  const password = document.getElementById("password").value;

  if (!userId || !password) {
    showAlert("Error", "Please enter both User ID and Password!", "error");
    return;
  }

  let user = null;

  if (role === "admin") {
    const admin = JSON.parse(localStorage.getItem("admin"));
    if (admin && admin.userId === userId && admin.password === password) {
      user = admin;
    }
  } else {
    const customers = getCustomers();
    user = customers.find(
      (customer) => customer.userId === userId && customer.password === password
    );
  }

  if (user) {
    // Set current user session
    localStorage.setItem("currentUser", JSON.stringify(user));

    // Redirect to appropriate dashboard
    if (role === "admin") {
      window.location.href = "admin-dashboard.html";
    } else {
      window.location.href = "customer-dashboard.html";
    }
  } else {
    showAlert("Error", "Invalid User ID or Password!", "error");
  }
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

function checkAuth(requiredRole) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    window.location.href = "index.html";
    return false;
  }

  if (requiredRole && currentUser.role !== requiredRole) {
    window.location.href = "index.html";
    return false;
  }

  return true;
}
