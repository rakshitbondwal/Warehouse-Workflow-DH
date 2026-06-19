// Chart.js Visualizations for Divine Hindu Warehouse

let charts = {};

function initCharts() {
  const accent = "#c4501a";
  const green = "#2d7a4f";
  const blue = "#1a5fa8";
  const amber = "#b06b00";
  const muted = "#6b6760";
  const border = "#e2ddd6";

  // Status Chart (Doughnut)
  const ctxStatus = document.getElementById("statusChart");
  if (ctxStatus) {
    charts.status = new Chart(ctxStatus, {
      type: "doughnut",
      data: {
        labels: ["Dispatched", "Packing", "Picking/Pending"],
        datasets: [{
          data: [231, 38, 15],
          backgroundColor: [green, amber, accent],
          borderWidth: 1,
          borderColor: "#fff"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { boxWidth: 12, font: { family: "Segoe UI", size: 11 } }
          }
        },
        cutout: "70%"
      }
    });
  }

  // Trend Chart (Bar)
  const ctxTrend = document.getElementById("trendChart");
  if (ctxTrend) {
    charts.trend = new Chart(ctxTrend, {
      type: "bar",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{
          label: "Orders Dispatched",
          data: [180, 195, 215, 202, 240, 255, 231],
          backgroundColor: accent,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { grid: { color: border }, ticks: { font: { size: 10 } } },
          x: { grid: { display: false }, ticks: { font: { size: 10 } } }
        }
      }
    });
  }

  // Dispatch Rate Chart (Line)
  const ctxRate = document.getElementById("dispatchRateChart");
  if (ctxRate) {
    charts.rate = new Chart(ctxRate, {
      type: "line",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{
          label: "Dispatch Rate %",
          data: [79.2, 80.5, 82.1, 78.9, 83.3, 85.0, 81.3],
          borderColor: blue,
          backgroundColor: "rgba(26, 95, 168, 0.1)",
          fill: true,
          tension: 0.3,
          borderWidth: 2,
          pointRadius: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { min: 70, max: 90, grid: { color: border }, ticks: { font: { size: 10 } } },
          x: { grid: { display: false }, ticks: { font: { size: 10 } } }
        }
      }
    });
  }

  // Category Chart (Horizontal Bar)
  const ctxCat = document.getElementById("categoryChart");
  if (ctxCat) {
    charts.category = new Chart(ctxCat, {
      type: "bar",
      data: {
        labels: ["Incense", "Puja Essentials", "Idols", "Spiritual Wear"],
        datasets: [{
          data: [104, 75, 42, 10],
          backgroundColor: [amber, accent, blue, muted],
          borderRadius: 4
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { grid: { color: border }, ticks: { font: { size: 10 } } },
          y: { grid: { display: false }, ticks: { font: { size: 10 } } }
        }
      }
    });
  }
}

// Function to update status charts when simulator state changes
function updateChartsData(dispatched, packing, picking) {
  if (charts.status) {
    charts.status.data.datasets[0].data = [dispatched, packing, picking];
    charts.status.update();
  }
  if (charts.trend) {
    // Update Sunday's data point
    charts.trend.data.datasets[0].data[6] = dispatched;
    charts.trend.update();
  }
  if (charts.rate) {
    // Update Sunday's rate (dispatched / total received * 100)
    const totalToday = dispatched + packing + picking;
    const rate = totalToday > 0 ? ((dispatched / totalToday) * 100).toFixed(1) : 0;
    charts.rate.data.datasets[0].data[6] = parseFloat(rate);
    charts.rate.update();
  }
}

// Initialize charts once loaded
window.addEventListener("load", () => {
  // Wait a short time for defer scripts
  setTimeout(initCharts, 100);
});
