// ============================================================
//  ALL OUR DATA LIVES HERE
//  transactions = our master list of every entry
//  currentFilter = which filter button is active ("all" by default)
// ============================================================
let transactions = [];
let currentFilter = "all";

// ============================================================
//  STEP 1 — GRAB REFERENCES TO HTML ELEMENTS
//  We find each element by its id (the name tags we set in HTML)
//  and store them in variables so we can use them easily
// ============================================================
const descriptionInput = document.getElementById("description");
const amountInput      = document.getElementById("amount");
const typeSelect       = document.getElementById("type");
const categorySelect   = document.getElementById("category");
const addBtn           = document.getElementById("add-btn");
const transactionList  = document.getElementById("transaction-list");
const emptyMessage     = document.getElementById("empty-message");
const balanceEl        = document.getElementById("balance");
const totalIncomeEl    = document.getElementById("total-income");
const totalExpensesEl  = document.getElementById("total-expenses");
const filterBtns       = document.querySelectorAll(".filter-btn");

// ============================================================
//  STEP 2 — LISTEN FOR THE "ADD" BUTTON CLICK
//  When the user clicks "+ Add Transaction", run addTransaction()
// ============================================================
addBtn.addEventListener("click", addTransaction);
descriptionInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") addTransaction();
});

amountInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") addTransaction();
});
// ============================================================
//  STEP 3 — THE addTransaction FUNCTION
//  This runs every time the user clicks the add button
// ============================================================
function addTransaction() {

  // Read what the user typed/selected
  const description = descriptionInput.value.trim();
  const amount      = parseFloat(amountInput.value);
  const type        = typeSelect.value;
  const category    = categorySelect.value;

  // --- VALIDATION: don't add if fields are empty or invalid ---
  if (description === "") {
    alert("Please enter a description.");
    return; // stop the function here
  }
  if (isNaN(amount) || amount <= 0) {
    alert("Please enter a valid amount greater than 0.");
    return;
  }

  // --- BUILD THE TRANSACTION OBJECT ---
  // Date.now() gives a unique number based on the current time
  // We use it as an id so we can find and delete this item later
  const newTransaction = {
  id: Date.now(),
  description: description,
  amount: amount,
  type: type,
  category: category,
  date: new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }),
};

  // Add the new transaction to our master list
  transactions.push(newTransaction);

  // Save to localStorage so data survives a page refresh
  saveToStorage();

  // Clear the input fields so the form is ready for the next entry
  descriptionInput.value = "";
  amountInput.value      = "";

  // Re-render the list and update the totals
  renderTransactions();
  updateSummary();
}

// ============================================================
//  STEP 4 — RENDER (DRAW) THE TRANSACTION LIST
//  This function clears the list and redraws it from scratch
//  every time something changes (add, delete, or filter)
// ============================================================
function renderTransactions() {

  // Clear whatever is currently shown in the list
  transactionList.innerHTML = "";

  // Filter the master list based on the active filter button
  const filtered = transactions.filter(function(tx) {
    if (currentFilter === "all") return true;
    return tx.type === currentFilter;
  });

  // If nothing to show, display the empty message
  if (filtered.length === 0) {
    emptyMessage.style.display = "block";
    return;
  }

  // Hide the empty message since we have items
  emptyMessage.style.display = "none";

  // Loop through each transaction and create an HTML row for it
  filtered.forEach(function(tx) {

    // Create a new <li> element
    const li = document.createElement("li");
    li.classList.add("transaction-item");

    // Fill it with HTML — notice we use tx.description, tx.amount etc.
    li.innerHTML = `
      <div class="tx-dot ${tx.type}"></div>

      <div class="tx-info">
        <div class="tx-description">${tx.description}</div>
        <div class="tx-category">${tx.category} · ${tx.date}</div>
      </div>

      <div class="tx-amount ${tx.type}">
        ${tx.type === "income" ? "+" : "-"}$${tx.amount.toFixed(2)}
      </div>

      <button class="delete-btn" onclick="deleteTransaction(${tx.id})">x</button>
    `;

    // Add the finished row to the list on the page
    transactionList.appendChild(li);
  });
}

// ============================================================
//  STEP 5 — UPDATE THE SUMMARY NUMBERS IN THE HEADER
//  Recalculates balance, total income, and total expenses
// ============================================================
function updateSummary() {

  // Add up all income transactions
  const totalIncome = transactions
    .filter(tx => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Add up all expense transactions
  const totalExpenses = transactions
    .filter(tx => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Balance = income minus expenses
  const balance = totalIncome - totalExpenses;

  // Update the header cards with the new numbers
  totalIncomeEl.textContent   = `$${totalIncome.toFixed(2)}`;
  totalExpensesEl.textContent = `$${totalExpenses.toFixed(2)}`;
  balanceEl.textContent       = `$${balance.toFixed(2)}`;

  // Change balance colour: red if negative, white if positive
  balanceEl.style.color = balance < 0 ? "#ffd5d5" : "white";
  // Add or remove the warning animation based on balance
  if (balance < 0) {
    balanceEl.classList.add("balance-negative");
  } else {
    balanceEl.classList.remove("balance-negative");
  }
}

// ============================================================
//  STEP 6 — DELETE A TRANSACTION
//  Removes the item with the matching id from our list
// ============================================================
function deleteTransaction(id) {

  // Keep every transaction EXCEPT the one with this id
  transactions = transactions.filter(tx => tx.id !== id);

  // Save the updated list and refresh the display
  saveToStorage();
  renderTransactions();
  updateSummary();
}

// ============================================================
//  STEP 7 — FILTER BUTTONS
//  When a filter button is clicked, update currentFilter
//  and re-render the list
// ============================================================
filterBtns.forEach(function(btn) {
  btn.addEventListener("click", function() {

    // Remove "active" class from all buttons
    filterBtns.forEach(b => b.classList.remove("active"));

    // Add "active" class to the one that was just clicked
    btn.classList.add("active");

    // Update the current filter value
    currentFilter = btn.dataset.filter;

    // Redraw the list with the new filter applied
    renderTransactions();
  });
});

// ============================================================
//  STEP 8 — LOCALSTORAGE: SAVE & LOAD DATA
//  This is how data survives a page refresh
//  localStorage can only store text, so we convert our
//  array to text (JSON.stringify) and back (JSON.parse)
// ============================================================
function saveToStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function loadFromStorage() {
  const stored = localStorage.getItem("transactions");
  if (stored) {
    transactions = JSON.parse(stored);
  }
}

// ============================================================
//  STEP 9 — START THE APP
//  When the page first loads, pull saved data and render it
// ============================================================
loadFromStorage();
renderTransactions();
updateSummary();