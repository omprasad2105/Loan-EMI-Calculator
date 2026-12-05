// DOM Elements
const amountInput = document.getElementById("amountInput");
const amountSlider = document.getElementById("amountSlider");

const rateInput = document.getElementById("rateInput");
const rateSlider = document.getElementById("rateSlider");

const tenureInput = document.getElementById("tenureInput");
const tenureSlider = document.getElementById("tenureSlider");
const tenureType = document.getElementById("tenureType");

const monthlyEmiEl = document.getElementById("monthlyEmi");
const totalPrincipalEl = document.getElementById("totalPrincipal");
const totalInterestEl = document.getElementById("totalInterest");
const totalPayableEl = document.getElementById("totalPayable");

const principalBar = document.getElementById("principalBar");
const interestBar = document.getElementById("interestBar");
const principalPercentEl = document.getElementById("principalPercent");
const interestPercentEl = document.getElementById("interestPercent");

const toggleScheduleBtn = document.getElementById("toggleScheduleBtn");
const tableWrapper = document.getElementById("tableWrapper");
const scheduleBody = document.getElementById("scheduleBody");

// Currency Formatter
const formatCurrency = (num) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

// Synchronize Number Input & Range Slider
function syncInputs(numberEl, sliderEl) {
  numberEl.addEventListener("input", () => {
    sliderEl.value = numberEl.value;
    calculateLoan();
  });

  sliderEl.addEventListener("input", () => {
    numberEl.value = sliderEl.value;
    calculateLoan();
  });
}

syncInputs(amountInput, amountSlider);
syncInputs(rateInput, rateSlider);
syncInputs(tenureInput, tenureSlider);

// Handle Years vs Months Switch
tenureType.addEventListener("change", () => {
  if (tenureType.value === "months") {
    tenureInput.max = 360;
    tenureSlider.max = 360;
    tenureInput.value = Math.min(360, Math.round(tenureInput.value * 12));
  } else {
    tenureInput.max = 30;
    tenureSlider.max = 30;
    tenureInput.value = Math.max(1, Math.round(tenureInput.value / 12));
  }
  tenureSlider.value = tenureInput.value;
  calculateLoan();
});

// Toggle Amortization Table
toggleScheduleBtn.addEventListener("click", () => {
  const isHidden = tableWrapper.classList.toggle("hidden");
  toggleScheduleBtn.textContent = isHidden ? "Show Schedule" : "Hide Schedule";
});

// Core EMI & Amortization Calculation
function calculateLoan() {
  const principal = parseFloat(amountInput.value) || 0;
  const annualRate = parseFloat(rateInput.value) || 0;
  const rawTenure = parseInt(tenureInput.value, 10) || 1;

  const totalMonths = tenureType.value === "years" ? rawTenure * 12 : rawTenure;
  const monthlyRate = annualRate / 12 / 100;

  let emi = 0;
  if (monthlyRate === 0) {
    emi = principal / totalMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, totalMonths);
    emi = (principal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayable = emi * totalMonths;
  const totalInterest = totalPayable - principal;

  // Update Summary Display
  monthlyEmiEl.textContent = formatCurrency(emi);
  totalPrincipalEl.textContent = formatCurrency(principal);
  totalInterestEl.textContent = formatCurrency(totalInterest);
  totalPayableEl.textContent = formatCurrency(totalPayable);

  // Update Ratio Progress Bar
  const principalRatio = totalPayable > 0 ? (principal / totalPayable) * 100 : 100;
  const interestRatio = 100 - principalRatio;

  principalBar.style.width = `${principalRatio.toFixed(1)}%`;
  interestBar.style.width = `${interestRatio.toFixed(1)}%`;
  principalPercentEl.textContent = `Principal: ${principalRatio.toFixed(1)}%`;
  interestPercentEl.textContent = `Interest: ${interestRatio.toFixed(1)}%`;

  // Generate Monthly Amortization Table
  generateSchedule(principal, monthlyRate, emi, totalMonths);
}

function generateSchedule(principal, monthlyRate, emi, totalMonths) {
  let balance = principal;
  let rowsHtml = "";

  for (let month = 1; month <= totalMonths; month++) {
    const interestForMonth = balance * monthlyRate;
    let principalForMonth = emi - interestForMonth;
    balance -= principalForMonth;

    if (balance < 0.01) balance = 0;

    rowsHtml += `
      <tr>
        <td>${month}</td>
        <td>${formatCurrency(emi)}</td>
        <td>${formatCurrency(principalForMonth)}</td>
        <td>${formatCurrency(interestForMonth)}</td>
        <td>${formatCurrency(balance)}</td>
      </tr>
    `;
  }

  scheduleBody.innerHTML = rowsHtml;
}

// Initial Run on Load
calculateLoan();