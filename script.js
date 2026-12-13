// Same rules as the C++ program
const ZAKAT_RATE = 0.025;
const SILVER_NISAB_TOLA = 52.5;

const $ = (id) => document.getElementById(id);
const money = (n) =>
  "Rs " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = (id) => Number($(id).value) || 0;

// Show the gold price box only if the user owns gold (like the if in getInput())
$("goldTola").addEventListener("input", () => {
  $("goldPriceBox").classList.toggle("hidden", num("goldTola") <= 0);
});

$("zakatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const error = $("error");
  error.classList.add("hidden");

  const silverPrice = num("silverPrice");
  const cash = num("cash");
  const goldTola = num("goldTola");
  const goldPrice = goldTola > 0 ? num("goldPrice") : 0;
  const silverTola = num("silverTola");
  const business = num("business");
  const debts = num("debts");

  // Input checking
  if (silverPrice <= 0) {
    return showError("Silver price must be more than 0.");
  }
  if ([cash, goldTola, goldPrice, silverTola, business, debts].some((v) => v < 0)) {
    return showError("Please enter numbers of 0 or more.");
  }
  if (goldTola > 0 && goldPrice <= 0) {
    return showError("Please enter today's gold price per tola.");
  }

  // calculate()
  const goldValue = goldTola * goldPrice;
  const silverValue = silverTola * silverPrice;
  const totalWealth = cash + goldValue + silverValue + business - debts;
  const nisab = SILVER_NISAB_TOLA * silverPrice;
  const isFard = totalWealth >= nisab;
  const zakat = isFard ? totalWealth * ZAKAT_RATE : 0;

  // showResult()
  $("rCash").textContent = money(cash);
  $("rGold").textContent = money(goldValue);
  $("rSilver").textContent = money(silverValue);
  $("rBusiness").textContent = money(business);
  $("rDebts").textContent = money(debts);
  $("rTotal").textContent = money(totalWealth);
  $("rNisab").textContent = money(nisab);

  const verdict = $("verdict");
  if (isFard) {
    verdict.className = "verdict fard";
    verdict.innerHTML =
      `Zakat is FARD on you.<span class="amount">${money(zakat)}</span>` +
      `(2.5% of your total wealth)`;
  } else {
    verdict.className = "verdict notfard";
    verdict.textContent = "Your wealth is less than the Nisab. Zakat is NOT fard.";
  }

  $("result").classList.remove("hidden");
  $("result").scrollIntoView({ behavior: "smooth" });
});

$("resetBtn").addEventListener("click", () => {
  $("result").classList.add("hidden");
  $("error").classList.add("hidden");
  $("goldPriceBox").classList.add("hidden");
});

function showError(message) {
  const error = $("error");
  error.textContent = message;
  error.classList.remove("hidden");
}
