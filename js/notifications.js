// Notifications and Toast Alerts Engine

let notifications = [
  { id: 1, text: "Receipt-2025-0844: Quality check pending for incoming shipment.", type: "amber", time: "5m ago" },
  { id: 2, text: "Low stock alert: 'Premium Brass Diya Set' has only 12 units remaining.", type: "red", time: "12m ago" },
  { id: 3, text: "Delhivery logistics pickup vehicle arrived at gate 2.", type: "blue", time: "25m ago" }
];

function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  
  let icon = "✓";
  if (type === "danger") icon = "✕";
  if (type === "warn") icon = "⚠";
  if (type === "info") icon = "ℹ";

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-text">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
  `;

  container.appendChild(toast);

  // Auto remove after 4 seconds
  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.animation = "slideIn 0.3s ease reverse";
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}

function addNotification(text, type = "info") {
  const id = notifications.length ? Math.max(...notifications.map(n => n.id)) + 1 : 1;
  notifications.unshift({ id, text, type, time: "Just now" });
  renderNotifications();
  showToast(text, type === "red" ? "danger" : type === "amber" ? "warn" : type);
}

function renderNotifications() {
  const list = document.getElementById("notif-list");
  const countBadge = document.getElementById("notif-count");
  if (!list) return;

  list.innerHTML = "";
  if (notifications.length === 0) {
    list.innerHTML = `<div style="padding: 20px; text-align: center; color: var(--muted)">No alerts today. All systems green.</div>`;
    countBadge.classList.add("hidden");
    return;
  }

  countBadge.classList.remove("hidden");
  countBadge.textContent = notifications.length;

  notifications.forEach(n => {
    const item = document.createElement("div");
    item.className = "notif-item";
    item.innerHTML = `
      <span class="notif-dot ${n.type}"></span>
      <div class="notif-text">
        <div>${n.text}</div>
        <div class="notif-time">${n.time}</div>
      </div>
    `;
    list.appendChild(item);
  });
}

function clearAllAlerts() {
  notifications = [];
  renderNotifications();
  showToast("All alerts cleared", "info");
}

function showBanner(text) {
  const banner = document.getElementById("notif-banner");
  const bannerText = document.getElementById("notif-banner-text");
  if (!banner || !bannerText) return;

  if (text) {
    bannerText.textContent = text;
    banner.classList.remove("hidden");
  } else {
    banner.classList.add("hidden");
  }
}

// Wire up header toggle
document.addEventListener("DOMContentLoaded", () => {
  const toggleBtn = document.getElementById("notif-toggle");
  const panel = document.getElementById("notif-panel");
  
  if (toggleBtn && panel) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      panel.classList.toggle("hidden");
    });

    document.addEventListener("click", (e) => {
      if (!panel.contains(e.target) && e.target !== toggleBtn) {
        panel.classList.add("hidden");
      }
    });
  }

  renderNotifications();
});
