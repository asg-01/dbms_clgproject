// API Base URL
const API_URL = "http://localhost:3000/api";

// Global state
let currentCustomer = null;
let billItems = [];
let medicines = [];

// Tab Management
function showTab(tabName) {
  // Hide all tabs
  document.querySelectorAll(".tab-content").forEach((tab) => {
    tab.classList.remove("active");
  });

  // Remove active class from all buttons
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  // Show selected tab
  document.getElementById(tabName).classList.add("active");
  event.target.classList.add("active");

  // Load data based on tab
  if (tabName === "medicines") loadMedicines();
  if (tabName === "customers") loadCustomers();
  if (tabName === "bills") loadBills();
}

// Customer Functions
async function searchCustomer() {
  const phone = document.getElementById("customerPhone").value;
  if (!phone) return alert("Please enter phone number");

  try {
    const response = await fetch(`${API_URL}/customers/search/phone/${phone}`);
    const result = await response.json();

    if (result.success && result.data.length > 0) {
      currentCustomer = result.data[0];
      displayCustomerInfo();
    } else {
      alert("Customer not found. Please add new customer.");
      showAddCustomerForm();
      document.getElementById("newCustomerPhone").value = phone;
    }
  } catch (error) {
    alert("Error searching customer: " + error.message);
  }
}

function displayCustomerInfo() {
  const infoBox = document.getElementById("customerInfo");
  infoBox.innerHTML = `
        <strong>Customer:</strong> ${currentCustomer.customer_name}<br>
        <strong>Phone:</strong> ${currentCustomer.phone}<br>
        <strong>Email:</strong> ${currentCustomer.email || "N/A"}
    `;
  infoBox.classList.add("show");
}

function showAddCustomerForm() {
  document.getElementById("addCustomerForm").style.display = "block";
}

function hideAddCustomerForm() {
  document.getElementById("addCustomerForm").style.display = "none";
}

async function addCustomer() {
  const name = document.getElementById("newCustomerName").value;
  const phone = document.getElementById("newCustomerPhone").value;
  const email = document.getElementById("newCustomerEmail").value;
  const address = document.getElementById("newCustomerAddress").value;

  if (!name || !phone) return alert("Name and phone are required");

  try {
    const response = await fetch(`${API_URL}/customers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer_name: name, phone, email, address }),
    });

    const result = await response.json();

    if (result.success) {
      alert("Customer added successfully!");
      currentCustomer = {
        customer_id: result.data.customer_id,
        customer_name: name,
        phone,
        email,
        address,
      };
      displayCustomerInfo();
      hideAddCustomerForm();
      // Clear form
      document.getElementById("newCustomerName").value = "";
      document.getElementById("newCustomerPhone").value = "";
      document.getElementById("newCustomerEmail").value = "";
      document.getElementById("newCustomerAddress").value = "";
    } else {
      alert("Error: " + result.error);
    }
  } catch (error) {
    alert("Error adding customer: " + error.message);
  }
}

// Medicine Functions
async function searchMedicine() {
  const searchTerm = document.getElementById("medicineSearch").value;
  if (searchTerm.length < 2) {
    document.getElementById("medicineResults").classList.remove("show");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/medicines`);
    const result = await response.json();

    if (result.success) {
      medicines = result.data.filter((m) =>
        m.medicine_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      displayMedicineResults();
    }
  } catch (error) {
    console.error("Error searching medicines:", error);
  }
}

function displayMedicineResults() {
  const resultsDiv = document.getElementById("medicineResults");

  if (medicines.length === 0) {
    resultsDiv.innerHTML = '<div class="search-item">No medicines found</div>';
  } else {
    resultsDiv.innerHTML = medicines
      .map(
        (med) => `
            <div class="search-item" onclick='addMedicineToBill(${JSON.stringify(
              med
            )})'>
                <strong>${med.medicine_name}</strong> - ₹${med.price} 
                <span class="badge ${
                  med.stock_quantity > 30 ? "badge-success" : "badge-warning"
                }">
                    Stock: ${med.stock_quantity}
                </span>
            </div>
        `
      )
      .join("");
  }

  resultsDiv.classList.add("show");
}

function addMedicineToBill(medicine) {
  // Check if already in bill
  const existing = billItems.find(
    (item) => item.medicine_id === medicine.medicine_id
  );

  if (existing) {
    if (existing.quantity < medicine.stock_quantity) {
      existing.quantity++;
    } else {
      alert("Cannot add more. Insufficient stock!");
      return;
    }
  } else {
    billItems.push({
      medicine_id: medicine.medicine_id,
      medicine_name: medicine.medicine_name,
      unit_price: medicine.price,
      quantity: 1,
      stock_quantity: medicine.stock_quantity,
    });
  }

  updateBillItemsTable();
  document.getElementById("medicineSearch").value = "";
  document.getElementById("medicineResults").classList.remove("show");
}

function updateBillItemsTable() {
  const tbody = document.getElementById("billItemsBody");

  if (billItems.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="5" class="empty-message">No items added</td></tr>';
    document.getElementById("totalAmount").textContent = "₹0.00";
    return;
  }

  tbody.innerHTML = billItems
    .map(
      (item, index) => `
        <tr>
            <td>${item.medicine_name}</td>
            <td>₹${item.unit_price}</td>
            <td>
                <input type="number" value="${item.quantity}" min="1" max="${
        item.stock_quantity
      }" 
                       style="width: 80px;" onchange="updateQuantity(${index}, this.value)">
            </td>
            <td>₹${(item.quantity * item.unit_price).toFixed(2)}</td>
            <td><button class="delete-btn" onclick="removeItem(${index})">Remove</button></td>
        </tr>
    `
    )
    .join("");

  updateTotal();
}

function updateQuantity(index, newQuantity) {
  const quantity = parseInt(newQuantity);
  if (quantity < 1 || quantity > billItems[index].stock_quantity) {
    alert("Invalid quantity!");
    updateBillItemsTable();
    return;
  }
  billItems[index].quantity = quantity;
  updateBillItemsTable();
}

function removeItem(index) {
  billItems.splice(index, 1);
  updateBillItemsTable();
}

function updateTotal() {
  const total = billItems.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  );
  document.getElementById("totalAmount").textContent = "₹" + total.toFixed(2);
}

async function generateBill() {
  if (!currentCustomer) return alert("Please select a customer first");
  if (billItems.length === 0) return alert("Please add items to the bill");

  const payment_method = document.getElementById("paymentMethod").value;

  const billData = {
    customer_id: currentCustomer.customer_id,
    payment_method: payment_method,
    items: billItems.map((item) => ({
      medicine_id: item.medicine_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
    })),
  };

  try {
    const response = await fetch(`${API_URL}/bills`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(billData),
    });

    const result = await response.json();

    if (result.success) {
      alert(
        `Bill generated successfully!\nBill ID: ${result.data.bill_id}\nTotal: ₹${result.data.total_amount}`
      );
      clearBill();
    } else {
      alert("Error generating bill: " + result.error);
    }
  } catch (error) {
    alert("Error: " + error.message);
  }
}

function clearBill() {
  currentCustomer = null;
  billItems = [];
  document.getElementById("customerPhone").value = "";
  document.getElementById("customerInfo").classList.remove("show");
  document.getElementById("medicineSearch").value = "";
  updateBillItemsTable();
}

// Medicines Tab
async function loadMedicines() {
  const listDiv = document.getElementById("medicinesList");
  listDiv.innerHTML = '<div class="loading">Loading medicines</div>';

  try {
    const response = await fetch(`${API_URL}/medicines`);
    const result = await response.json();

    if (result.success) {
      listDiv.innerHTML = `
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Price</th>
                            <th>Stock</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${result.data
                          .map(
                            (med) => `
                            <tr>
                                <td>${med.medicine_id}</td>
                                <td>${med.medicine_name}</td>
                                <td>₹${med.price}</td>
                                <td>
                                    <span class="badge ${
                                      med.stock_quantity > 30
                                        ? "badge-success"
                                        : med.stock_quantity > 10
                                        ? "badge-warning"
                                        : "badge-danger"
                                    }">
                                        ${med.stock_quantity}
                                    </span>
                                </td>
                            </tr>
                        `
                          )
                          .join("")}
                    </tbody>
                </table>
            `;
    }
  } catch (error) {
    listDiv.innerHTML = '<div class="error">Error loading medicines</div>';
  }
}

function showAddMedicineForm() {
  document.getElementById("addMedicineForm").style.display = "block";
}

function hideAddMedicineForm() {
  document.getElementById("addMedicineForm").style.display = "none";
}

async function addMedicine() {
  const data = {
    medicine_name: document.getElementById("medName").value,
    price: document.getElementById("medPrice").value,
    stock_quantity: document.getElementById("medStock").value,
  };

  if (!data.medicine_name || !data.price || !data.stock_quantity) {
    return alert("Please fill all required fields");
  }

  try {
    const response = await fetch(`${API_URL}/medicines`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (result.success) {
      alert("Medicine added successfully!");
      hideAddMedicineForm();
      loadMedicines();
      // Clear form
      document.getElementById("medName").value = "";
      document.getElementById("medPrice").value = "";
      document.getElementById("medStock").value = "";
    } else {
      alert("Error: " + result.error);
    }
  } catch (error) {
    alert("Error adding medicine: " + error.message);
  }
}

// Customers Tab
async function loadCustomers() {
  const listDiv = document.getElementById("customersList");
  listDiv.innerHTML = '<div class="loading">Loading customers</div>';

  try {
    const response = await fetch(`${API_URL}/customers`);
    const result = await response.json();

    if (result.success) {
      listDiv.innerHTML = result.data
        .map(
          (customer) => `
                <div class="card">
                    <h4>${customer.customer_name}</h4>
                    <p><strong>Phone:</strong> ${customer.phone}</p>
                    <p><strong>Email:</strong> ${customer.email || "N/A"}</p>
                    <p><strong>Address:</strong> ${
                      customer.address || "N/A"
                    }</p>
                </div>
            `
        )
        .join("");
    }
  } catch (error) {
    listDiv.innerHTML = '<div class="error">Error loading customers</div>';
  }
}

// Bills Tab
async function loadBills() {
  const listDiv = document.getElementById("billsList");
  listDiv.innerHTML = '<div class="loading">Loading bills</div>';

  try {
    const response = await fetch(`${API_URL}/bills`);
    const result = await response.json();

    if (result.success) {
      listDiv.innerHTML = `
                <table>
                    <thead>
                        <tr>
                            <th>Bill ID</th>
                            <th>Date</th>
                            <th>Customer</th>
                            <th>Phone</th>
                            <th>Amount</th>
                            <th>Payment</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${result.data
                          .map(
                            (bill) => `
                            <tr>
                                <td>#${bill.bill_id}</td>
                                <td>${new Date(
                                  bill.bill_date
                                ).toLocaleString()}</td>
                                <td>${bill.customer_name}</td>
                                <td>${bill.phone}</td>
                                <td><strong>₹${bill.total_amount}</strong></td>
                                <td><span class="badge badge-success">${
                                  bill.payment_method
                                }</span></td>
                                <td>
                                    <button class="btn-small" onclick="viewBillDetails(${
                                      bill.bill_id
                                    })">📋 View Items</button>
                                </td>
                            </tr>
                            <tr id="bill-details-${
                              bill.bill_id
                            }" style="display: none;">
                                <td colspan="7" style="padding: 0;">
                                    <div id="bill-items-${
                                      bill.bill_id
                                    }" class="bill-details-container"></div>
                                </td>
                            </tr>
                        `
                          )
                          .join("")}
                    </tbody>
                </table>
            `;
    }
  } catch (error) {
    listDiv.innerHTML = '<div class="error">Error loading bills</div>';
  }
}

// View Bill Details (Items)
async function viewBillDetails(billId) {
  const detailsRow = document.getElementById(`bill-details-${billId}`);
  const itemsDiv = document.getElementById(`bill-items-${billId}`);

  // Toggle visibility
  if (detailsRow.style.display === "table-row") {
    detailsRow.style.display = "none";
    return;
  }

  detailsRow.style.display = "table-row";
  itemsDiv.innerHTML = '<div class="loading">Loading items...</div>';

  try {
    console.log("Fetching items for bill:", billId);
    const response = await fetch(`${API_URL}/bills/${billId}`);
    const result = await response.json();
    console.log("Bill items response:", result);

    if (result.success && result.data.length > 0) {
      const billData = result.data;

      itemsDiv.innerHTML = `
        <div style="padding: 15px 20px; background: #f8f9fa;">
          <strong style="color: #6366f1;">📋 Items Purchased:</strong>
          <ul style="margin: 10px 0; padding-left: 20px; list-style: none;">
            ${billData
              .map(
                (item) => `
              <li style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;">
                <strong>${item.medicine_name}</strong> - ${item.quantity} unit${
                  item.quantity > 1 ? "s" : ""
                }
              </li>
            `
              )
              .join("")}
          </ul>
        </div>
      `;
    } else {
      itemsDiv.innerHTML =
        '<div style="padding: 20px; color: #999;">No items found for this bill.</div>';
    }
  } catch (error) {
    console.error("Error loading bill items:", error);
    itemsDiv.innerHTML =
      '<div class="error" style="padding: 20px;">Error loading bill items</div>';
  }
}

// Reports Functions
async function loadSalesSummary() {
  const div = document.getElementById("salesSummary");
  div.innerHTML = '<div class="loading">Loading</div>';

  try {
    const response = await fetch(`${API_URL}/reports/sales-summary`);
    const result = await response.json();

    if (result.success) {
      const data = result.data;
      div.innerHTML = `
                <div class="card">
                    <p><strong>Total Bills:</strong> ${data.total_bills}</p>
                    <p><strong>Total Revenue:</strong> ₹${
                      data.total_revenue || 0
                    }</p>
                    <p><strong>Average Bill Value:</strong> ₹${(
                      data.average_bill_value || 0
                    ).toFixed(2)}</p>
                    <p><strong>Highest Bill:</strong> ₹${
                      data.highest_bill || 0
                    }</p>
                </div>
            `;
    }
  } catch (error) {
    div.innerHTML = '<div class="error">Error loading summary</div>';
  }
}

async function loadTopMedicines() {
  const div = document.getElementById("topMedicines");
  div.innerHTML = '<div class="loading">Loading</div>';

  try {
    const response = await fetch(`${API_URL}/reports/top-medicines`);
    const result = await response.json();

    if (result.success) {
      div.innerHTML = `
                <table>
                    <thead>
                        <tr>
                            <th>Medicine</th>
                            <th>Units Sold</th>
                            <th>Revenue</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${result.data
                          .map(
                            (med) => `
                            <tr>
                                <td>${med.medicine_name}</td>
                                <td>${med.total_sold}</td>
                                <td>₹${med.total_revenue}</td>
                            </tr>
                        `
                          )
                          .join("")}
                    </tbody>
                </table>
            `;
    }
  } catch (error) {
    div.innerHTML = '<div class="error">Error loading report</div>';
  }
}

async function loadLowStock() {
  const div = document.getElementById("lowStock");
  div.innerHTML = '<div class="loading">Loading</div>';

  try {
    const response = await fetch(`${API_URL}/reports/low-stock`);
    const result = await response.json();

    if (result.success) {
      if (result.data.length === 0) {
        div.innerHTML =
          '<div class="card"><p>No low stock items found!</p></div>';
      } else {
        div.innerHTML = result.data
          .map(
            (med) => `
                    <div class="card">
                        <h4>${med.medicine_name}</h4>
                        <p><strong>Stock:</strong> <span class="badge badge-danger">${med.stock_quantity} units</span></p>
                        <p><strong>Category:</strong> ${med.category}</p>
                    </div>
                `
          )
          .join("");
      }
    }
  } catch (error) {
    div.innerHTML = '<div class="error">Error loading report</div>';
  }
}

async function loadExpiringSoon() {
  const div = document.getElementById("expiringSoon");
  div.innerHTML = '<div class="loading">Loading</div>';

  try {
    const response = await fetch(`${API_URL}/reports/expiring-soon`);
    const result = await response.json();

    if (result.success) {
      if (result.data.length === 0) {
        div.innerHTML =
          '<div class="card"><p>No medicines expiring soon!</p></div>';
      } else {
        div.innerHTML = result.data
          .map(
            (med) => `
                    <div class="card">
                        <h4>${med.medicine_name}</h4>
                        <p><strong>Expiry Date:</strong> <span class="badge badge-warning">${new Date(
                          med.expiry_date
                        ).toLocaleDateString()}</span></p>
                        <p><strong>Stock:</strong> ${
                          med.stock_quantity
                        } units</p>
                        <p><strong>Category:</strong> ${med.category}</p>
                    </div>
                `
          )
          .join("");
      }
    }
  } catch (error) {
    div.innerHTML = '<div class="error">Error loading report</div>';
  }
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  console.log("Medical Shop Billing System - Frontend Loaded");
});
