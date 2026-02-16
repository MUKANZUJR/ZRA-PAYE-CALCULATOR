// Get numeric value from an input field by ID
// If the field is empty, return 0 instead of NaN
function getValue(id) {
  return parseFloat(document.getElementById(id).value) || 0;
}

// Calculate Gross Pay (basic + allowances)
function getGrossPay(basic, allow) {
  return basic + allow;
}

// Calculate NAPSA contribution (5% of gross pay)
function getNapsa(gross) {
  return gross * 0.05;
}

// Calculate NHIMA contribution (example: 1% of gross pay)
function getNhima(gross) {
  return gross * 0.01;
}

// Add up all contributions (NAPSA + NHIMA + statutory)
function getTotalContributions(napsa, nhima, statutory) {
  return napsa + nhima + statutory;
}

// Work out PAYE tax using Zambia’s tax bands
function calculateTaxBands(gross) {
  // Band limits and rates
  const bands = [5100, 2000, 2100, Infinity];
  const rates = [0, 0.20, 0.30, 0.37];
  let remaining = gross;
  let results = [];

  // Loop through each band
  for (let i = 0; i < bands.length; i++) {
    if (remaining <= 0) {
      results.push({ income: 0, tax: 0 });
      continue;
    }
    const income = Math.min(remaining, bands[i]); // income in this band
    const tax = income * rates[i];               // tax for this band
    results.push({ income, tax });
    remaining -= income;                         // reduce remaining income
  }
  return results;
}

// Update the results on the page
function updateUI(results, bands) {
  // Update quick results section
  document.getElementById("gross").textContent = `K${results.gross.toFixed(2)}`;
  document.getElementById("napsa").textContent = `K${results.napsa.toFixed(2)}`;
  document.getElementById("nhi").textContent = `K${results.nhima.toFixed(2)}`;
  document.getElementById("contrib").textContent = `K${results.totalContrib.toFixed(2)}`;
  document.getElementById("tax").textContent = `K${results.paye.toFixed(2)}`;
  document.getElementById("deductions").textContent = `K${results.totalDeduct.toFixed(2)}`;
  document.getElementById("net").textContent = `K${results.net.toFixed(2)}`;

  // Update tax bands table rows
  const rows = document.querySelectorAll(".tax-brackets tbody tr");
  bands.forEach((b, i) => {
    rows[i].children[1].textContent = b.income.toFixed(2); // Chargeable Income
    rows[i].children[3].textContent = b.tax.toFixed(2);    // Tax Due
  });
}

// Main calculation function (brings everything together)
function calculate() {
  const basic = getValue("basicPay");
  const allow = getValue("allowances");
  const statutory = getValue("statContribution");

  const gross = getGrossPay(basic, allow);
  const napsa = getNapsa(gross);
  const nhima = getNhima(gross);
  const totalContrib = getTotalContributions(napsa, nhima, statutory);
  const bands = calculateTaxBands(gross);
  const paye = bands.reduce((sum, b) => sum + b.tax, 0); // total PAYE tax
  const totalDeduct = totalContrib + paye;               // all deductions
  const net = gross - totalDeduct;                       // net salary

  // Update the page with results
  updateUI({ gross, napsa, nhima, totalContrib, paye, totalDeduct, net }, bands);
}

// Clear all inputs and reset results
function clearAll() {
  ["basicPay","allowances","statContribution"].forEach(id => document.getElementById(id).value = "");
  calculate();
}

// Run calculation automatically whenever inputs change
["basicPay","allowances","statContribution"].forEach(id => {
  document.getElementById(id).addEventListener("input", calculate);
});

// Clear button resets everything
document.getElementById("clearBtn").addEventListener("click", clearAll);

// Run once when the page loads
calculate();
