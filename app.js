const INDICATOR = "SP.DYN.IMRT.IN";
const COUNTRY = "USA";
const API_URL = `https://api.worldbank.org/v2/country/${COUNTRY}/indicator/${INDICATOR}?format=json&per_page=200`;

async function fetchData() {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error(`World Bank API responded with ${res.status}`);
  const payload = await res.json();
  if (!Array.isArray(payload) || payload.length < 2) {
    throw new Error("Unexpected response shape from World Bank API");
  }
  return payload[1]
    .filter((row) => row && row.value !== null)
    .map((row) => ({ year: Number(row.date), value: Number(row.value) }))
    .sort((a, b) => a.year - b.year);
}

function renderKpis(rows) {
  const container = document.getElementById("kpis");
  if (!rows.length) return;
  const latest = rows[rows.length - 1];
  const earliest = rows[0];
  const peak = rows.reduce((acc, r) => (r.value > acc.value ? r : acc), rows[0]);
  const pctDrop = ((earliest.value - latest.value) / earliest.value) * 100;

  const cards = [
    {
      label: `Latest (${latest.year})`,
      value: latest.value.toFixed(1),
      sub: "per 1,000 live births",
    },
    {
      label: `Earliest (${earliest.year})`,
      value: earliest.value.toFixed(1),
      sub: "per 1,000 live births",
    },
    {
      label: "Total decline",
      value: `${pctDrop.toFixed(1)}%`,
      sub: `from ${earliest.year} to ${latest.year}`,
    },
    {
      label: `Peak in series (${peak.year})`,
      value: peak.value.toFixed(1),
      sub: "per 1,000 live births",
    },
  ];

  container.innerHTML = cards
    .map(
      (c) => `
      <div class="kpi">
        <p class="kpi-label">${c.label}</p>
        <p class="kpi-value">${c.value}</p>
        <p class="kpi-sub">${c.sub}</p>
      </div>`
    )
    .join("");
}

function renderTrendChart(rows) {
  const ctx = document.getElementById("trendChart").getContext("2d");
  new Chart(ctx, {
    type: "line",
    data: {
      labels: rows.map((r) => r.year),
      datasets: [
        {
          label: "Infant mortality rate",
          data: rows.map((r) => r.value),
          borderColor: "#38bdf8",
          backgroundColor: "rgba(56, 189, 248, 0.18)",
          fill: true,
          tension: 0.3,
          pointRadius: 2,
          pointHoverRadius: 5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { labels: { color: "#e2e8f0" } },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.parsed.y.toFixed(1)} per 1,000 live births`,
          },
        },
      },
      scales: {
        x: {
          ticks: { color: "#94a3b8", maxRotation: 0, autoSkip: true },
          grid: { color: "rgba(148,163,184,0.1)" },
        },
        y: {
          ticks: { color: "#94a3b8" },
          grid: { color: "rgba(148,163,184,0.1)" },
          title: { display: true, text: "Per 1,000 live births", color: "#94a3b8" },
        },
      },
    },
  });
}

function renderDecadeChart(rows) {
  const buckets = new Map();
  for (const r of rows) {
    const decade = Math.floor(r.year / 10) * 10;
    if (!buckets.has(decade)) buckets.set(decade, []);
    buckets.get(decade).push(r.value);
  }
  const labels = [...buckets.keys()].sort((a, b) => a - b);
  const averages = labels.map((d) => {
    const arr = buckets.get(d);
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  });

  const ctx = document.getElementById("decadeChart").getContext("2d");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels.map((d) => `${d}s`),
      datasets: [
        {
          label: "Avg rate",
          data: averages,
          backgroundColor: "rgba(244, 114, 182, 0.6)",
          borderColor: "#f472b6",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#e2e8f0" } },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.parsed.y.toFixed(1)} per 1,000 live births (avg)`,
          },
        },
      },
      scales: {
        x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(148,163,184,0.1)" } },
        y: {
          ticks: { color: "#94a3b8" },
          grid: { color: "rgba(148,163,184,0.1)" },
          title: { display: true, text: "Per 1,000 live births", color: "#94a3b8" },
        },
      },
    },
  });
}

function renderTable(rows) {
  const tbody = document.querySelector("#dataTable tbody");
  const newest = [...rows].sort((a, b) => b.year - a.year);
  tbody.innerHTML = newest
    .map((r) => `<tr><td>${r.year}</td><td>${r.value.toFixed(2)}</td></tr>`)
    .join("");
}

function showError(message) {
  const main = document.querySelector("main");
  const banner = document.createElement("div");
  banner.className = "error";
  banner.textContent = `Could not load data: ${message}`;
  main.prepend(banner);
}

(async function init() {
  try {
    const rows = await fetchData();
    if (!rows.length) {
      showError("No data points returned by the API.");
      return;
    }
    document.getElementById("trendHint").textContent =
      `Showing ${rows.length} years of observations (${rows[0].year}–${rows[rows.length - 1].year}).`;
    renderKpis(rows);
    renderTrendChart(rows);
    renderDecadeChart(rows);
    renderTable(rows);
  } catch (err) {
    console.error(err);
    showError(err.message || String(err));
  }
})();
