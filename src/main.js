import "./styles.css";
import { formatAddress, getProperty, searchAddresses } from "./edmonton.js";

const status = document.querySelector("#status");
const currency = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  maximumFractionDigits: 0,
});

function showSearch() {
  const input = document.querySelector("#address");
  const results = document.querySelector("#results");
  let timer;
  let request;

  document.querySelector("#search").hidden = false;
  document.querySelector("#address-search").addEventListener("submit", (event) => {
    event.preventDefault();
    results.querySelector("a")?.click();
  });

  input.addEventListener("input", () => {
    clearTimeout(timer);
    request?.abort();
    results.replaceChildren();
    const term = input.value.trim();
    status.textContent = term ? "Searching…" : "";
    if (!term) return;

    request = new AbortController();
    const { signal } = request;

    timer = setTimeout(async () => {
      try {
        const matches = await searchAddresses(term, signal);
        if (signal.aborted) return;

        for (const property of matches) {
          const item = document.createElement("li");
          const link = document.createElement("a");
          link.href = `/${encodeURIComponent(property.account_number)}`;
          link.textContent = formatAddress(property);
          item.append(link);
          results.append(item);
        }

        status.textContent = matches.length ? "" : "No matching addresses. Try a different search.";
      } catch {
        if (!signal.aborted) status.textContent = "Address search is unavailable. Try again.";
      }
    }, 500);
  });
}

async function showProperty(path) {
  document.querySelector("#new-search").hidden = false;
  status.textContent = "Loading assessment…";

  try {
    const accountNumber = decodeURIComponent(path);
    if (!/^\d+$/.test(accountNumber)) {
      status.textContent = "Property not found.";
      return;
    }

    const { address, current, history } = await getProperty(accountNumber);
    if (!address) {
      status.textContent = "Property not found.";
      return;
    }

    const name = formatAddress(address) || `Property ${accountNumber}`;
    const assessments = new Map();
    for (const row of history) {
      if (row.assessment_year && row.assessed_value) {
        assessments.set(Number(row.assessment_year), Number(row.assessed_value));
      }
    }
    const currentValue = Number(current?.assessed_value ?? NaN);
    const currentYear = Number(current?.assessment_year);
    if (Number.isFinite(currentValue) && currentYear > 0) {
      assessments.set(currentYear, currentValue);
    }

    const years = [...assessments.keys()].sort((a, b) => a - b);
    if (Number.isFinite(currentValue) && !(currentYear > 0)) {
      assessments.set("Current", currentValue);
      years.push("Current");
    }

    const latestYear = years.at(-1);
    const value = assessments.get(latestYear);
    document.title = `Open Property | ${name}`;
    document.querySelector("#property-address").textContent = name;
    document.querySelector("#assessment-value").textContent = Number.isFinite(value)
      ? currency.format(value)
      : "Assessment unavailable";
    document.querySelector("#assessment-year").textContent = latestYear === "Current"
      ? "Current assessment"
      : latestYear ?? "";
    document.querySelector("#property").hidden = false;
    status.textContent = "";
    if (years.length) await showChart(years, assessments);
  } catch (error) {
    status.textContent = error instanceof URIError
      ? "Property not found."
      : "Assessment data is unavailable. Try again.";
  }
}

async function showChart(years, assessments) {
  const { default: Chart } = await import("chart.js/auto");
  const canvas = document.querySelector("#chart");
  const ink = getComputedStyle(canvas).getPropertyValue("--link").trim();
  document.querySelector("#chart-panel").hidden = false;
  new Chart(canvas, {
    type: "line",
    data: {
      labels: years,
      datasets: [{
        label: "Assessment",
        data: years.map((year) => assessments.get(year)),
        borderColor: ink,
        backgroundColor: ink,
        cubicInterpolationMode: "monotone",
      }],
    },
    options: {
      color: getComputedStyle(canvas).color,
      plugins: { legend: { display: false } },
      scales: { y: { ticks: { callback: (value) => currency.format(value) } } },
    },
  });
}

const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
if (path) void showProperty(path);
else showSearch();
