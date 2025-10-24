// script.js
const BASE_URL = "http://localhost:5000/api";

// --- Fetch Data ---
async function fetchData(table, period) {
  try {
    const res = await fetch(`${BASE_URL}/${table}/${period}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`❌ Error loading ${table} (${period}):`, err);
    return [];
  }
}

// --- Gradient Helper ---
function createGradient(ctx, chartArea, color) {
  if (!chartArea) return color;
  const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
  gradient.addColorStop(0, color.replace("0.8", "0.15"));
  gradient.addColorStop(0.5, color.replace("0.8", "0.4"));
  gradient.addColorStop(1, color.replace("0.8", "0.9"));
  return gradient;
}

// --- Palette ---
const chartColors = [
  { bg: "rgba(30, 136, 229, 0.8)", border: "#1E88E5" },
  { bg: "rgba(46, 204, 113, 0.8)", border: "#2ECC71" },
  { bg: "rgba(255, 193, 7, 0.8)", border: "#FFC107" },
  { bg: "rgba(155, 89, 182, 0.8)", border: "#9B59B6" },
  { bg: "rgba(231, 76, 60, 0.8)", border: "#E74C3C" },
  { bg: "rgba(26, 188, 156, 0.8)", border: "#1ABC9C" },
  { bg: "rgba(0, 188, 212, 0.8)", border: "#00BCD4" },
  { bg: "rgba(233, 30, 99, 0.8)", border: "#E91E63" },
];
function getColor(i) {
  return chartColors[i % chartColors.length];
}

// --- Render Chart ---
function renderChart(containerId, title, labels, data, type = "bar", period = "daily") {
  const container = document.getElementById(containerId);
  container.innerHTML = "";
  const canvas = document.createElement("canvas");
  container.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  const color = getColor(Math.floor(Math.random() * chartColors.length));

  const dataset = {
    label: title,
    data,
    backgroundColor: (context) =>
      createGradient(context.chart.ctx, context.chart.chartArea, color.bg),
    borderColor: color.border,
    borderWidth: 2,
    borderRadius: 8,
    hoverBackgroundColor: color.border,
    ...(type === "line" && {
      fill: true,
      tension: 0.4,
      borderWidth: 3,
      pointBackgroundColor: "#fff",
      pointBorderColor: color.border,
      pointHoverRadius: 7,
    }),
  };

  const chart = new Chart(ctx, {
    type,
    data: { labels, datasets: [dataset] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        title: {
          display: true,
          text: title,
          color: "#514e4eff",
          font: { size: 18, weight: 700 },
          padding: { bottom: 10 },
        },
        tooltip: {
          backgroundColor: "rgba(0,0,0,0.85)",
          titleColor: "#fff",
          bodyColor: "#eee",
          cornerRadius: 6,
          padding: 12,
          displayColors: false,
        },
      },
      layout: { padding: 10 },
      animation: {
        duration: 1200,
        easing: "easeOutElastic",
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#666", font: { size: 12, weight: 500 } },
        },
        y: {
          beginAtZero: true,
          grid: { color: "rgba(0,0,0,0.05)", drawBorder: false },
          ticks: {
            color: "#666",
            font: { size: 12, weight: 500 },
            callback: (v) => new Intl.NumberFormat().format(v),
          },
        },
      },
    },
    plugins: [
      {
        id: "shadowGlow",
        afterDatasetsDraw(chart) {
          const { ctx, chartArea } = chart;
          ctx.save();
          ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
          ctx.shadowBlur = 15;
          ctx.shadowOffsetY = 6;
          ctx.fillRect(chartArea.left, chartArea.top, 0, 0);
          ctx.restore();
        },
      },
    ],
  });
}

// --- Load Reports ---
async function loadReports(period) {
  const container = document.getElementById(`${period}-content`);
  container.innerHTML = `<p class="text-muted">Loading ${period} data...</p>`;

  const [
    dailySummary, driverPerf, cityReport, customerMetrics,
    serviceQuality, paymentSummary, driverIncentives,
    operationalEfficiency, marketingRoi, financials,
  ] = await Promise.all([
    fetchData("daily_summary", period),
    fetchData("driver_performance", period),
    fetchData("city_report", period),
    fetchData("customer_metrics", period),
    fetchData("service_quality", period),
    fetchData("payment_summary", period),
    fetchData("driver_incentives", period),
    fetchData("operational_efficiency", period),
    fetchData("marketing_roi", period),
    fetchData("financials", period),
  ]);

  container.innerHTML = `
    <div class="row g-4">
      <div class="col-lg-6"><div id="${period}-dailySummary" class="chart-card"></div></div>
      <div class="col-lg-6"><div id="${period}-driverPerformance" class="chart-card"></div></div>
      <div class="col-lg-6"><div id="${period}-cityReport" class="chart-card"></div></div>
      <div class="col-lg-6"><div id="${period}-customerMetrics" class="chart-card"></div></div>
      <div class="col-lg-6"><div id="${period}-serviceQuality" class="chart-card"></div></div>
      <div class="col-lg-6"><div id="${period}-paymentSummary" class="chart-card"></div></div>
      <div class="col-lg-6"><div id="${period}-driverIncentives" class="chart-card"></div></div>
      <div class="col-lg-6"><div id="${period}-operationalEfficiency" class="chart-card"></div></div>
      <div class="col-lg-6"><div id="${period}-marketingRoi" class="chart-card"></div></div>
      <div class="col-lg-6"><div id="${period}-financials" class="chart-card"></div></div>
    </div>
  `;

  if (dailySummary.length)
    renderChart(`${period}-dailySummary`, "Revenue", dailySummary.map(d => d.label), dailySummary.map(d => d.revenue), "bar", period);
  if (driverPerf.length)
    renderChart(`${period}-driverPerformance`, "Driver Ratings", driverPerf.map(d => d.driver_name), driverPerf.map(d => d.rating), "bar", period);
  if (cityReport.length)
    renderChart(`${period}-cityReport`, "City", cityReport.map(d => d.city), cityReport.map(d => d.revenue), "bar", period);
  if (customerMetrics.length)
    renderChart(`${period}-customerMetrics`, "Customer", ["New", "Returning"], [customerMetrics[0].new_customers, customerMetrics[0].returning_customers], "doughnut", period);
  if (serviceQuality.length)
    renderChart(`${period}-serviceQuality`, "Service", serviceQuality.map(s => s.reason), serviceQuality.map(s => s.count), "bar", period);
  if (paymentSummary.length)
    renderChart(`${period}-paymentSummary`, "Payment", paymentSummary.map(p => p.method), paymentSummary.map(p => p.amount), "bar", period);
  if (driverIncentives.length)
    renderChart(`${period}-driverIncentives`, "Driver", driverIncentives.map(d => d.label), driverIncentives.map(d => d.incentives), "bar", period);
  if (operationalEfficiency.length)
    renderChart(`${period}-operationalEfficiency`, "Efficiency", operationalEfficiency.map(o => o.metric), operationalEfficiency.map(o => o.current_value), "bar", period);
  if (marketingRoi.length)
    renderChart(`${period}-marketingRoi`, "Marketing", marketingRoi.map(m => m.campaign), marketingRoi.map(m => m.roi), "bar", period);
  if (financials.length)
    renderChart(`${period}-financials`, "Profit", financials.map(f => f.label), financials.map(f => f.profit), "bar", period);

  document.getElementById("lastRefreshed").textContent = new Date().toLocaleTimeString();
}

// --- Tabs ---
document.querySelectorAll(".nav-link").forEach(tab => {
  tab.addEventListener("click", e => {
    const text = e.target.textContent.toLowerCase();
    const period = text.includes("today") ? "today" : text.includes("week") ? "week" : "month";
    loadReports(period);
  });
});

// --- Initialize ---
document.getElementById("currentDate").textContent = new Date().toDateString();
loadReports("today");

// --- 3D Card Tilt Effect ---
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".chart-card");
  cards.forEach(card => {
    card.addEventListener("mousemove", e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / 20) * -1;
      const rotateY = ((x - centerX) / 20);
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0)";
    });
  });
});
