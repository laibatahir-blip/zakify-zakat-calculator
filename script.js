// Same calculation rules as the C++ program
const ZAKAT_RATE = 0.025;
const SILVER_NISAB_TOLA = 52.5;

const $ = (id) => document.getElementById(id);
const money = (n) =>
  "Rs " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = (id) => Number($(id).value) || 0;

// ==================== AUTHENTICATION LOGIC ====================
let isRegisterMode = false;
let currentUser = JSON.parse(localStorage.getItem("zakify_session")) || null;

function updateAuthUI() {
  if (currentUser) {
    $("authScreen").classList.add("hidden");
    $("appScreen").classList.remove("hidden");
    $("welcomeUser").textContent = `👤 ${currentUser.name}`;
    renderHistory();
  } else {
    $("authScreen").classList.remove("hidden");
    $("appScreen").classList.add("hidden");
  }
}

$("tabLogin").addEventListener("click", () => {
  isRegisterMode = false;
  $("tabLogin").classList.add("active");
  $("tabRegister").classList.remove("active");
  $("nameField").classList.add("hidden");
  $("authTitle").textContent = "Welcome Back";
  $("authSubtitle").textContent = "Sign in to access your Zakat dashboard.";
  $("authSubmitBtn").textContent = "Sign In";
  $("authError").classList.add("hidden");
});

$("tabRegister").addEventListener("click", () => {
  isRegisterMode = true;
  $("tabRegister").classList.add("active");
  $("tabLogin").classList.remove("active");
  $("nameField").classList.remove("hidden");
  $("authTitle").textContent = "Create Account";
  $("authSubtitle").textContent = "Register to save your Zakat records.";
  $("authSubmitBtn").textContent = "Create Account";
  $("authError").classList.add("hidden");
});

$("authForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("userEmail").value.trim().toLowerCase();
  const password = $("userPassword").value.trim();
  const name = $("userName").value.trim();
  const users = JSON.parse(localStorage.getItem("zakify_users")) || {};

  if (isRegisterMode) {
    if (!name) return showAuthError("Please enter your full name.");
    if (users[email]) return showAuthError("An account with this email already exists.");
    users[email] = { name, email, password };
    localStorage.setItem("zakify_users", JSON.stringify(users));
    currentUser = { name, email };
  } else {
    if (!users[email] || users[email].password !== password) {
      return showAuthError("Invalid email or password.");
    }
    currentUser = { name: users[email].name, email };
  }

  localStorage.setItem("zakify_session", JSON.stringify(currentUser));
  $("authForm").reset();
  updateAuthUI();
});

$("guestBtn").addEventListener("click", () => {
  currentUser = { name: "Guest User", email: "guest" };
  localStorage.setItem("zakify_session", JSON.stringify(currentUser));
  updateAuthUI();
});

$("logoutBtn").addEventListener("click", () => {
  currentUser = null;
  localStorage.removeItem("zakify_session");
  updateAuthUI();
});

function showAuthError(msg) {
  $("authError").textContent = msg;
  $("authError").classList.remove("hidden");
}

// ==================== NAVIGATION TABS ====================
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".view-section").forEach((v) => v.classList.add("hidden"));
    btn.classList.add("active");
    $(btn.dataset.view).classList.remove("hidden");
  });
});

// ==================== CALCULATOR LOGIC ====================
$("goldTola").addEventListener("input", () => {
  $("goldPriceBox").classList.toggle("hidden", num("goldTola") <= 0);
});

$("zakatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  $("error").classList.add("hidden");

  const silverPrice = num("silverPrice");
  const cash = num("cash");
  const goldTola = num("goldTola");
  const goldPrice = goldTola > 0 ? num("goldPrice") : 0;
  const silverTola = num("silverTola");
  const business = num("business");
  const debts = num("debts");

  if (silverPrice <= 0) return showError("Silver price must be more than 0.");
  if ([cash, goldTola, goldPrice, silverTola, business, debts].some((v) => v < 0)) {
    return showError("Please enter numbers of 0 or more.");
  }
  if (goldTola > 0 && goldPrice <= 0) {
    return showError("Please enter today's gold price per tola.");
  }

  const goldValue = goldTola * goldPrice;
  const silverValue = silverTola * silverPrice;
  const totalWealth = cash + goldValue + silverValue + business - debts;
  const nisab = SILVER_NISAB_TOLA * silverPrice;
  const isFard = totalWealth >= nisab;
  const zakat = isFard ? totalWealth * ZAKAT_RATE : 0;

  $("rCash").textContent = money(cash);
  $("rGold").textContent = money(goldValue);
  $("rSilver").textContent = money(silverValue);
  $("rBusiness").textContent = money(business);
  $("rDebts").textContent = "- " + money(debts);
  $("rTotal").textContent = money(totalWealth);
  $("rNisab").textContent = money(nisab);

  const verdict = $("verdict");
  if (isFard) {
    verdict.className = "verdict fard";
    verdict.innerHTML =
      `Zakat is FARD on you <span class="amount">${money(zakat)}</span>` +
      `2.5% of your Net Zakatable Wealth`;
  } else {
    verdict.className = "verdict notfard";
    verdict.textContent = "Your wealth is below Nisab. Zakat is NOT Fard.";
  }

  $("emptyResult").classList.add("hidden");
  $("result").classList.remove("hidden");

  saveHistory({
    date: new Date().toLocaleDateString("en-PK", { dateStyle: "medium" }),
    totalWealth,
    zakat,
    isFard
  });
});

$("resetBtn").addEventListener("click", () => {
  $("result").classList.add("hidden");
  $("emptyResult").classList.remove("hidden");
  $("error").classList.add("hidden");
  $("goldPriceBox").classList.add("hidden");
});

function showError(message) {
  $("error").textContent = message;
  $("error").classList.remove("hidden");
}

// ==================== HISTORY STORAGE ====================
function saveHistory(entry) {
  if (!currentUser) return;
  const key = `zakify_history_${currentUser.email}`;
  const list = JSON.parse(localStorage.getItem(key)) || [];
  list.unshift(entry);
  localStorage.setItem(key, JSON.stringify(list.slice(0, 10)));
  renderHistory();
}

function renderHistory() {
  if (!currentUser) return;
  const key = `zakify_history_${currentUser.email}`;
  const list = JSON.parse(localStorage.getItem(key)) || [];
  const container = $("historyList");

  if (list.length === 0) {
    container.innerHTML = `<p class="hint">No calculations saved yet.</p>`;
    return;
  }

  container.innerHTML = list
    .map(
      (item) => `
      <div class="history-item">
        <div>
          <strong>${item.date}</strong>
          <div class="hint">Net Wealth: ${money(item.totalWealth)}</div>
        </div>
        <div style="text-align:right">
          <strong style="color:${item.isFard ? "#064e3b" : "#64748b"}">
            ${item.isFard ? money(item.zakat) : "Not Fard"}
          </strong>
          <div class="hint">${item.isFard ? "Zakat Payable" : "Below Nisab"}</div>
        </div>
      </div>`
    )
    .join("");
}

$("clearHistoryBtn").addEventListener("click", () => {
  if (!currentUser) return;
  localStorage.removeItem(`zakify_history_${currentUser.email}`);
  renderHistory();
});

// Initialize on page load
updateAuthUI();

 
 
    

