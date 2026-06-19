// Divine Hindu Warehouse Workflow Application Logic

// Current working states for simulators
let selectedGrnId = null;
let selectedOrderId = null;
let inboundState = { step: 1, checksCount: 0 };
let fulfillmentState = { step: 1, packagingSelected: null };

// Baseline stats that we will increment as the user plays with the simulators
let stats = {
  ordersTodayCount: 284,
  baseDispatchedCount: 228, // base to match initial 231 (since data has 3 dispatched orders)
  avgPackTime: 4.2,
  returnIssues: 4
};

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setupReportTabs();
  renderAllStaticData();
  renderInboundTable();
  renderOrdersQueue();
  renderInventoryTable();
  renderWarehouseGrid();
  updateMetrics();
});

// Setup navigation tabs
function setupNavigation() {
  const navLinks = document.querySelectorAll("#nav a");
  const sections = document.querySelectorAll("main > section");

  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      
      // Remove active from all
      navLinks.forEach(l => l.classList.remove("active"));
      sections.forEach(s => s.classList.remove("active"));

      // Set active
      link.classList.add("active");
      const sectionId = link.getAttribute("data-section");
      document.getElementById(sectionId).classList.add("active");

      // Auto scroll to top
      window.scrollTo(0, 0);
    });
  });
}

// Setup inner tabs in Reports section
function setupReportTabs() {
  const tabBtns = document.querySelectorAll("#reports .tab-btn");
  const tabPanels = document.querySelectorAll("#reports .tab-panel");

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      tabBtns.forEach(b => b.classList.remove("active"));
      tabPanels.forEach(p => p.classList.remove("active"));

      btn.classList.add("active");
      const tabId = btn.getAttribute("data-tab");
      document.getElementById(`tab-${tabId}`).classList.add("active");
    });
  });
}

// Render checklists, tool lists, rollout steps dynamically
function renderAllStaticData() {
  const data = window.warehouseData;

  // Workflow tab steps
  const workflowContainer = document.getElementById("workflow-steps");
  if (workflowContainer) {
    workflowContainer.innerHTML = data.workflowSteps.map(step => `
      <div class="step">
        <div class="step-left">
          <div class="step-num">${step.step}</div>
          ${step.step < data.workflowSteps.length ? '<div class="step-line"></div>' : ''}
        </div>
        <div class="step-body">
          <div class="step-title">${step.title}</div>
          <div class="step-desc">${step.desc}</div>
          <div class="step-tags">
            ${step.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
          </div>
        </div>
      </div>
    `).join('');
  }

  // Tools & Plan - Tools Grid
  const toolsGrid = document.getElementById("tools-grid");
  if (toolsGrid) {
    toolsGrid.innerHTML = data.toolsStack.map(tool => `
      <div class="tool-card">
        <div class="tool-icon">${tool.icon}</div>
        <div class="tool-name">${tool.name}</div>
        <div class="tool-role">${tool.role}</div>
      </div>
    `).join('');
  }

  // Tools & Plan - Rollout Steps
  const rolloutContainer = document.getElementById("rollout-steps");
  if (rolloutContainer) {
    rolloutContainer.innerHTML = data.rolloutSteps.map(step => `
      <div class="step">
        <div class="step-left">
          <div class="step-num">${step.step}</div>
          ${step.step < data.rolloutSteps.length ? '<div class="step-line"></div>' : ''}
        </div>
        <div class="step-body">
          <div class="step-title">${step.title}</div>
          <div class="step-desc">${step.desc}</div>
          <div class="step-tags">
            ${step.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
          </div>
        </div>
      </div>
    `).join('');
  }

  // Tools & Plan - Challenges & Solutions
  const challengesContainer = document.getElementById("challenges");
  if (challengesContainer) {
    challengesContainer.innerHTML = data.challenges.map(item => `
      <div class="challenge-item ${item.class}">
        <div class="challenge-title">Challenge: ${item.title}</div>
        <div class="challenge-desc" style="margin-bottom:6px">${item.desc}</div>
        <div class="challenge-desc" style="font-weight:600; color:var(--text)">Standard Operating Procedure Solution: ${item.solution}</div>
      </div>
    `).join('');
  }
}

// ── INBOUND PROCESS ──

// Render Inbound Shipment Table
function renderInboundTable() {
  const tbody = document.getElementById("inbound-table-body");
  if (!tbody) return;

  tbody.innerHTML = window.warehouseData.inboundGRNs.map(g => {
    let badgeClass = "badge-amber";
    if (g.status === "Passed") badgeClass = "badge-green";
    if (g.status === "Rejected (Partial)") badgeClass = "badge-red";

    const varianceText = g.variance === null ? "—" : g.variance === 0 ? "0" : `${g.variance}`;
    const varianceClass = g.variance === null ? "col-muted" : g.variance === 0 ? "col-green" : g.variance < 0 ? "col-red" : "col-amber";

    const isSelected = selectedGrnId === g.grn ? "selected" : "";

    return `
      <tr class="clickable-row ${isSelected}" onclick="selectInboundGRN('${g.grn}')">
        <td class="mono blue">${g.grn}</td>
        <td>${g.supplier}</td>
        <td>${g.expected}</td>
        <td>${g.received === null ? "—" : g.received}</td>
        <td><span class="badge ${badgeClass}">${g.status}</span></td>
        <td class="${varianceClass}">${varianceText}</td>
      </tr>
    `;
  }).join('');
}

// Select GRN shipment for verification
function selectInboundGRN(grnId) {
  selectedGrnId = grnId;
  inboundState.step = 1;
  inboundState.checksCount = 0;
  
  renderInboundTable();
  renderQCStation();
}

// Render Quality Control simulator panel
function renderQCStation() {
  const panel = document.getElementById("qc-station");
  if (!panel) return;

  if (!selectedGrnId) {
    panel.innerHTML = `<div class="empty-state">Select a "Quality Control Pending" shipment from the shipments list to start the inbound workflow.</div>`;
    return;
  }

  const grn = window.warehouseData.inboundGRNs.find(g => g.grn === selectedGrnId);
  if (!grn) return;

  if (grn.status !== "Quality Control Pending") {
    // Read only view
    panel.innerHTML = `
      <div class="sim-title">
        <span>Receipt Receiving Portal</span>
        <span class="badge badge-green">Closed</span>
      </div>
      <div class="sim-body">
        <div style="margin-bottom:12px">
          <div class="sim-label">Receipt Code</div>
          <div class="sim-value mono blue">${grn.grn}</div>
        </div>
        <div class="sim-row">
          <div class="sim-label">Supplier</div>
          <div class="sim-value">${grn.supplier}</div>
        </div>
        <div class="sim-row">
          <div class="sim-label">Fulfillment Summary</div>
          <div style="font-size:13px; margin-top:4px">
            Expected Quantity: <strong>${grn.expected} units</strong><br/>
            Received Quantity: <strong>${grn.received} units</strong><br/>
            Quality Control Valuation: <span class="badge ${grn.status === "Passed" ? "badge-green" : "badge-red"}">${grn.status}</span>
          </div>
        </div>
        <div style="text-align:center; padding:16px; border:1px solid var(--border); border-radius:var(--radius-sm); background:var(--surface)">
          <span>Inbound complete. Stock levels synchronized with Warehouse Management System. Barcodes printed and applied.</span>
        </div>
      </div>
    `;
    return;
  }

  // Active Quality Control step routing
  if (inboundState.step === 1) {
    // Step 1 Checklist checks
    panel.innerHTML = `
      <div class="sim-title">
        <span>Quality Control Verification Station</span>
        <span class="badge badge-amber" style="animation:pulse 2s infinite">Step 1/2</span>
      </div>
      <div class="sim-body">
        <div>
          <div style="font-size:12px; margin-bottom:8px">Processing <strong>${grn.grn}</strong> from <strong>${grn.supplier}</strong></div>
          <div class="sim-label">Verify Inbound Checklist (Gate-In Checklist)</div>
          <ul class="sim-checklist">
            <li class="sim-checklist-item">
              <input type="checkbox" id="qc-check-1" onchange="toggleQCCheckbox()">
              <label for="qc-check-1">Check supplier invoice Purchase Order matches Warehouse Management System purchase orders.</label>
            </li>
            <li class="sim-checklist-item">
              <input type="checkbox" id="qc-check-2" onchange="toggleQCCheckbox()">
              <label for="qc-check-2">Verify carton count matches delivery slip (Expected: ${grn.expected} units).</label>
            </li>
            <li class="sim-checklist-item">
              <input type="checkbox" id="qc-check-3" onchange="toggleQCCheckbox()">
              <label for="qc-check-3">Inspect physical items for transit cracks, moisture, leaks, or dents.</label>
            </li>
            <li class="sim-checklist-item">
              <input type="checkbox" id="qc-check-4" onchange="toggleQCCheckbox()">
              <label for="qc-check-4">Verify packaging size and manufacturer retail labels are correct.</label>
            </li>
          </ul>
        </div>
        <div>
          <div style="margin-bottom:8px; font-size:11px; color:var(--muted)">All checklist items must be checked to enable barcode generation.</div>
          <button id="qc-next-btn" class="btn-sim" disabled onclick="nextQCStep()">Continue to Labeling & Barcodes →</button>
        </div>
      </div>
    `;
  } else if (inboundState.step === 2) {
    // Step 2 Generate and Print Barcode
    panel.innerHTML = `
      <div class="sim-title">
        <span>SKU Entry & Labeling</span>
        <span class="badge badge-amber">Step 2/2</span>
      </div>
      <div class="sim-body">
        <div>
          <div style="font-size:12px; margin-bottom:8px">Generating barcode labels for incoming goods:</div>
          <div class="scanner-container">
            <div class="barcode-mock"></div>
            <div class="barcode-text">DH-GRN-${grn.grn.split('-')[2]}</div>
          </div>
          <div style="margin-top:10px; font-size:12px;">
            Expected count is <strong>${grn.expected}</strong>. Input exact quantity received after count:
            <input type="number" id="qc-received-input" value="${grn.expected}" min="1" max="1000" style="width:100%; padding:8px; border:1px solid var(--border); border-radius:4px; font-size:13px; font-weight:bold; margin-top:6px;">
          </div>
        </div>
        <div>
          <button class="btn-sim" onclick="completeQCInbound()">Print Labels & Complete Gate-In</button>
          <button class="btn-sim secondary" style="margin-top:6px" onclick="inboundState.step = 1; renderQCStation()">Back</button>
        </div>
      </div>
    `;
  }
}

// Checkbox tracker for step 1 Inbound
function toggleQCCheckbox() {
  const c1 = document.getElementById("qc-check-1").checked;
  const c2 = document.getElementById("qc-check-2").checked;
  const c3 = document.getElementById("qc-check-3").checked;
  const c4 = document.getElementById("qc-check-4").checked;
  
  const nextBtn = document.getElementById("qc-next-btn");
  if (nextBtn) {
    nextBtn.disabled = !(c1 && c2 && c3 && c4);
  }
}

function nextQCStep() {
  inboundState.step = 2;
  renderQCStation();
}

// Complete the inbound cycle
function completeQCInbound() {
  const grn = window.warehouseData.inboundGRNs.find(g => g.grn === selectedGrnId);
  if (!grn) return;

  const inputVal = parseInt(document.getElementById("qc-received-input").value) || grn.expected;
  grn.received = inputVal;
  grn.variance = grn.received - grn.expected;
  
  if (grn.variance === 0) {
    grn.status = "Passed";
  } else {
    grn.status = "Passed"; // Mark passed but with negative variance logger
    addNotification(`Receipt ${grn.grn} received with variance: ${grn.variance} units. System levels updated.`, "amber");
  }

  // Update mock inventory stock counts for items
  // Since we received new boxes, let's add stock to our inventory!
  // We received 120 expected units for Shri Crafts (like copper lotas, diya sets, camphors)
  // Let's add +120 stock to "Pure Camphor Tablets" and "Premium Brass Diya Set"
  window.warehouseData.skus.find(s => s.id === "DH-001").stock += Math.floor(inputVal / 2);
  window.warehouseData.skus.find(s => s.id === "DH-009").stock += Math.floor(inputVal / 2);

  // Add a nice toast and notification
  addNotification(`Shipment received successfully. Barcode labels generated & printed.`, "success");
  
  // Refresh views
  selectedGrnId = null;
  renderInboundTable();
  renderQCStation();
  renderInventoryTable();
  renderWarehouseGrid();
  updateMetrics();
}


// ── OUTBOUND PICK-PACK SIMULATOR ──

// Render Orders queue list
function renderOrdersQueue() {
  const tbody = document.getElementById("dispatch-table");
  if (!tbody) return;

  tbody.innerHTML = window.warehouseData.orders.map(o => {
    let badgeClass = "badge-gray";
    if (o.status === "Dispatched") badgeClass = "badge-green";
    if (o.status === "Packing") badgeClass = "badge-amber";
    if (o.status === "Pending Pick") badgeClass = "badge-blue";

    const isSelected = selectedOrderId === o.id ? "selected" : "";

    return `
      <tr class="clickable-row ${isSelected}" onclick="selectOrderFulfillment('${o.id}')">
        <td class="mono blue">${o.id}</td>
        <td>${o.product} <span class="col-muted">x${o.qty}</span></td>
        <td>${o.qty}</td>
        <td>${o.courier}</td>
        <td><span class="badge ${badgeClass}">${o.status}</span></td>
      </tr>
    `;
  }).join('');
}

// Select order from the list
function selectOrderFulfillment(orderId) {
  selectedOrderId = orderId;
  fulfillmentState.step = 1;
  fulfillmentState.packagingSelected = null;
  
  renderOrdersQueue();
  renderFulfillmentStation();
}

// Render picking and packing console
function renderFulfillmentStation() {
  const panel = document.getElementById("fulfillment-station");
  if (!panel) return;

  if (!selectedOrderId) {
    panel.innerHTML = `<div class="empty-state">Select a "Pending Pick" or "Packing" order from the queue to start the workstation simulation.</div>`;
    return;
  }

  const order = window.warehouseData.orders.find(o => o.id === selectedOrderId);
  if (!order) return;

  if (order.status === "Dispatched") {
    panel.innerHTML = `
      <div class="sim-title">
        <span>Pick, Pack & Ship Console</span>
        <span class="badge badge-green">Dispatched</span>
      </div>
      <div class="sim-body">
        <div style="margin-bottom:12px">
          <div class="sim-label">Order ID</div>
          <div class="sim-value mono blue">${order.id}</div>
        </div>
        <div class="sim-row">
          <div class="sim-label">Product</div>
          <div class="sim-value">${order.product} (Qty: ${order.qty})</div>
        </div>
        <div class="sim-row">
          <div class="sim-label">Logistics Status</div>
          <div style="font-size:13px; margin-top:4px">
            Courier: <strong>${order.courier}</strong><br/>
            AWB Number: <strong class="mono">AWB-${order.id.split('-')[1]}1029</strong><br/>
            Status: <span class="badge badge-green">Package Handed Over</span>
          </div>
        </div>
        <div style="text-align:center; padding:16px; border:1px solid var(--border); border-radius:var(--radius-sm); background:var(--surface)">
          <span>Package scanned, weighted, and handed over to logistics driver. Outbound complete.</span>
        </div>
      </div>
    `;
    return;
  }

  // Active steps
  if (fulfillmentState.step === 1) {
    // Step 1: Picking
    panel.innerHTML = `
      <div class="sim-title">
        <span>Order Picker Portal</span>
        <span class="badge badge-blue">Step 1/4: Picking</span>
      </div>
      <div class="sim-body">
        <div>
          <div style="font-size:13.5px; margin-bottom:8px">Please retrieve items from storage zone:</div>
          <div style="background:var(--surface); border:1px solid var(--border); padding:10px; border-radius:4px; margin-bottom:12px;">
            <div class="sim-label">Item / Qty</div>
            <div style="font-size:14px; font-weight:bold">${order.product} <span class="col-red">x${order.qty}</span></div>
            <div style="display:flex; justify-content:space-between; margin-top:6px; font-size:12px">
              <span>Shelf Bin Location: <strong class="mono blue" style="background:var(--blue-light); padding:2px 6px; border-radius:3px">${order.bin}</strong></span>
              <span>SKU: <strong class="mono">${order.sku}</strong></span>
            </div>
          </div>
          <div class="sim-label">Simulate Handheld Barcode Scan (Confirm Location)</div>
          <div class="scanner-container">
            <div class="scanner-laser"></div>
            <div class="barcode-mock"></div>
            <div class="barcode-text">BIN-${order.bin}</div>
          </div>
        </div>
        <div>
          <button class="btn-sim" onclick="simulatePickScan()">Confirm Bin & Scan Barcode</button>
        </div>
      </div>
    `;
  } else if (fulfillmentState.step === 2) {
    // Step 2: Packaging material optimization
    const isFragile = order.sku === "DH-001" || order.sku === "DH-003" || order.sku === "DH-007" || order.sku === "DH-004";
    const recommendedPack = isFragile ? "Corrugated Box" : "Bubble Pouch";

    panel.innerHTML = `
      <div class="sim-title">
        <span>Pack Station Consoles</span>
        <span class="badge badge-amber">Step 2/4: Packaging</span>
      </div>
      <div class="sim-body">
        <div>
          <div style="font-size:13.5px; margin-bottom:6px">Select packaging material for <strong>${order.product}</strong>:</div>
          <div class="col-amber" style="font-size:12px; margin-bottom:10px;">
            ℹ️ Recommended packaging: <strong>${recommendedPack}</strong> ${isFragile ? "(Fragile item protection)" : ""}
          </div>
          <div class="pack-options">
            <div id="pack-box" class="pack-card" onclick="selectPackaging('box')">
              <div class="pack-card-icon">[Box]</div>
              <div class="pack-card-name">Corrugated Box</div>
              <div style="font-size:9px; color:var(--muted); margin-top:4px">Ideal for Idols, Brass, & Fragile crafts</div>
            </div>
            <div id="pack-pouch" class="pack-card" onclick="selectPackaging('pouch')">
              <div class="pack-card-icon">[Pouch]</div>
              <div class="pack-card-name">Bubble Pouch</div>
              <div style="font-size:9px; color:var(--muted); margin-top:4px">Ideal for Incense, Tablets, & Malas</div>
            </div>
          </div>
          <div style="margin-top:10px">
            <label style="display:flex; align-items:center; gap:8px; font-size:12px">
              <input type="checkbox" id="pack-slip-inserted"> Insert invoices, brochures, & free holy basil seeds card.
            </label>
          </div>
        </div>
        <div>
          <button class="btn-sim" id="pack-btn" disabled onclick="simulatePackComplete()">Seal Package & Verify</button>
        </div>
      </div>
    `;
    selectPackaging(isFragile ? 'box' : 'pouch');
  } else if (fulfillmentState.step === 3) {
    // Step 3: Weigh & Print Label
    const itemSku = window.warehouseData.skus.find(s => s.id === order.sku);
    const expectedWeight = itemSku ? ((itemSku.unitPrice * 1.5 + 100) * order.qty).toFixed(0) : 550; // mock weight
    const scaleWeight = (parseInt(expectedWeight) + (Math.random() * 10 - 5)).toFixed(0);

    panel.innerHTML = `
      <div class="sim-title">
        <span>Fulfillment Quality Control & Weight Verification</span>
        <span class="badge badge-amber">Step 3/4: Verification</span>
      </div>
      <div class="sim-body">
        <div>
          <div style="font-size:12.5px; margin-bottom:8px">USB scale verification & shipping label printing.</div>
          <div style="background:var(--surface); border:1px solid var(--border); border-radius:4px; padding:10px; margin-bottom:10px;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px">
              <div>
                <div class="sim-label">Target Weight</div>
                <div class="sim-value">${expectedWeight} g</div>
              </div>
              <div>
                <div class="sim-label">Actual Scale Weight</div>
                <div class="sim-value col-green" style="font-size:18px; line-height:1.2">${scaleWeight} g</div>
              </div>
            </div>
            <div style="font-size:11px; color:var(--green); margin-top:6px; font-weight:600">
              ✓ Weight variance within tolerance (&lt;5%). Mismatch check passed.
            </div>
          </div>
          
          <div class="sim-label">Print Shiprocket Label</div>
          <div class="shipping-label-container" style="max-height:120px; overflow-y:auto">
            <div class="shipping-label-header">
              <strong>DIVINE HINDU</strong>
              <strong>SHIPROCKET / DELHI</strong>
            </div>
            <div class="shipping-label-body">
              Order ID: ${order.id}<br/>
              Ship to: Customer Delivery Address, Delhi NCR<br/>
              Courier: ${order.courier}
              <div class="shipping-label-barcode"></div>
            </div>
          </div>
        </div>
        <div style="margin-top:10px">
          <button class="btn-sim" onclick="simulatePrintLabel()">Print & Paste Shipping Label</button>
        </div>
      </div>
    `;
  } else if (fulfillmentState.step === 4) {
    // Step 4: Courier handover
    panel.innerHTML = `
      <div class="sim-title">
        <span>Courier Logistics Handover</span>
        <span class="badge badge-amber">Step 4/4: Handover</span>
      </div>
      <div class="sim-body">
        <div>
          <div style="font-size:13px; margin-bottom:12px">Paste the printed AWB shipping label on the package and stage it at <strong>Zone D (Dispatch Dock)</strong>.</div>
          <div style="background:var(--surface); border:1px solid var(--border); padding:12px; border-radius:4px; margin-bottom:12px">
            <div class="sim-label">Logistic Provider</div>
            <div class="sim-value" style="display:flex; align-items:center; gap:8px">
              ${order.courier} Aggregate API
            </div>
            <div style="font-size:12px; margin-top:4px">Handover Manifest is ready. Dispatch driver needs manifest barcode verification.</div>
          </div>
        </div>
        <div>
          <button class="btn-sim" onclick="completeOrderFulfillment()">Manifest Scanned — Complete Handover</button>
        </div>
      </div>
    `;
  }
}

// Step 1: Scan bin barcode
function simulatePickScan() {
  const order = window.warehouseData.orders.find(o => o.id === selectedOrderId);
  if (!order) return;

  order.status = "Packing";
  order.progress = 50;
  fulfillmentState.step = 2;
  
  showToast(`Aisle Shelf Bin ${order.bin} scan verified! Product retrieved.`, "info");
  renderOrdersQueue();
  renderFulfillmentStation();
  updateMetrics();
}

// Step 2: Packaging details
function selectPackaging(type) {
  fulfillmentState.packagingSelected = type;
  
  const boxCard = document.getElementById("pack-box");
  const pouchCard = document.getElementById("pack-pouch");
  
  if (boxCard && pouchCard) {
    if (type === 'box') {
      boxCard.classList.add("selected");
      pouchCard.classList.remove("selected");
    } else {
      pouchCard.classList.add("selected");
      boxCard.classList.remove("selected");
    }
  }

  const btn = document.getElementById("pack-btn");
  if (btn) {
    btn.disabled = false;
  }
}

// Step 2 finish packing
function simulatePackComplete() {
  const check = document.getElementById("pack-slip-inserted").checked;
  if (!check) {
    showToast("Please check checklist: Insert invoice slip first!", "danger");
    return;
  }

  fulfillmentState.step = 3;
  renderFulfillmentStation();
}

// Step 3 print label
function simulatePrintLabel() {
  showToast("Thermal Printer: AWB label printed. Pasting on package...", "success");
  fulfillmentState.step = 4;
  renderFulfillmentStation();
}

// Step 4 Complete dispatch
function completeOrderFulfillment() {
  const order = window.warehouseData.orders.find(o => o.id === selectedOrderId);
  if (!order) return;

  order.status = "Dispatched";
  order.progress = 100;

  // Subtract physical inventory stock
  const skuData = window.warehouseData.skus.find(s => s.id === order.sku);
  if (skuData) {
    skuData.stock = Math.max(0, skuData.stock - order.qty);
  }

  stats.baseDispatchedCount += 1;
  addNotification(`Order ${order.id} dispatched via ${order.courier}. Tracking SMS triggered.`, "success");

  // Refresh
  selectedOrderId = null;
  renderOrdersQueue();
  renderFulfillmentStation();
  renderInventoryTable();
  renderWarehouseGrid();
  updateMetrics();
}


// ── INVENTORY & BIN LAYOUT ──

// Render inventory items table
function renderInventoryTable() {
  const tbody = document.getElementById("inventory-table");
  if (!tbody) return;

  tbody.innerHTML = window.warehouseData.skus.map(s => {
    let statusClass = "badge-green";
    let statusText = "Normal";

    if (s.stock === 0) {
      statusClass = "badge-red";
      statusText = "Out of Stock";
    } else if (s.stock <= s.reorder) {
      statusClass = "badge-amber";
      statusText = "Low Stock";
    }

    const daysLeft = s.stock === 0 ? 0 : Math.round(s.stock / s.velocity);

    return `
      <tr>
        <td class="mono">${s.id}</td>
        <td><strong>${s.name}</strong></td>
        <td><span class="mono blue" style="background:var(--blue-light); padding:2px 6px; border-radius:3px">${s.bin}</span></td>
        <td><strong>${s.stock} units</strong></td>
        <td class="col-muted">${s.reorder} units</td>
        <td>${s.velocity}/day</td>
        <td>${daysLeft === 0 ? '<span class="col-red" style="font-weight:bold">0 days</span>' : `${daysLeft} days`}</td>
        <td><span class="badge ${statusClass}">${statusText}</span></td>
      </tr>
    `;
  }).join('');
}

// Render shelf bin layout grid
function renderWarehouseGrid() {
  const grid = document.getElementById("visual-warehouse-grid");
  if (!grid) return;

  grid.innerHTML = "";

  // Render 24 bins representing the layout
  // Map our existing SKUs to some slots, let other slots be empty or generic items
  const skus = window.warehouseData.skus;
  const layoutBins = [
    { label: "A-01-01", skuId: "DH-001" },
    { label: "A-01-02", skuId: null, genericName: "Asthaghatu Brass bells" },
    { label: "A-01-03", skuId: null, genericName: "Havan Samagri Packs" },
    { label: "A-01-04", skuId: "DH-001" }, // Duplicate location
    { label: "A-02-01", skuId: null, genericName: "Brass incense burner" },
    { label: "A-02-02", skuId: "DH-004" },
    { label: "A-02-03", skuId: "DH-009" },
    { label: "A-02-04", skuId: null, genericName: "Sandalwood powder tins" },
    { label: "B-01-08", skuId: "DH-006" },
    { label: "B-02-06", skuId: "DH-010" },
    { label: "B-03-12", skuId: "DH-002" },
    { label: "B-04-02", skuId: "DH-008" },
    { label: "C-01-05", skuId: "DH-005" },
    { label: "C-02-01", skuId: "DH-003" },
    { label: "C-02-04", skuId: "DH-007" },
    { label: "C-03-01", skuId: null, genericName: "Ganga water jars XL" },
    { label: "C-03-02", skuId: null, genericName: "Rudraksha beads loose" }
  ];

  layoutBins.forEach(bin => {
    const element = document.createElement("div");
    element.className = "warehouse-bin";
    
    let labelColorClass = "";
    let itemTitle = "Empty Location";
    let stockCount = 0;
    let details = "Ready for Putaway";

    if (bin.skuId) {
      const sku = skus.find(s => s.id === bin.skuId);
      if (sku) {
        itemTitle = sku.name;
        stockCount = sku.stock;
        
        if (sku.stock === 0 || sku.stock <= sku.reorder) {
          labelColorClass = "low-stock";
          details = `<span class="col-red">Alert: Stock level low! (${sku.stock} left)</span>`;
        } else {
          const zoneLetter = sku.zone.toLowerCase();
          labelColorClass = `zone-${zoneLetter}`;
          details = `Zone ${sku.zone} (Fast/Mid Movers)`;
        }
      }
    } else {
      labelColorClass = "zone-b";
      itemTitle = bin.genericName;
      stockCount = 45;
      details = "Secondary Item Stock";
    }

    element.classList.add(labelColorClass);
    element.innerHTML = `
      <span>${bin.label}</span>
      <div class="bin-tooltip">
        <strong>Bin: ${bin.label}</strong><br/>
        Product: ${itemTitle}<br/>
        Stock: <strong>${stockCount} units</strong><br/>
        <div style="margin-top:6px; font-size:9px; border-top:1px solid #444; padding-top:4px">${details}</div>
      </div>
    `;

    // Click bin to simulate cycle count audit / quick update
    element.addEventListener("click", () => {
      if (bin.skuId) {
        const sku = skus.find(s => s.id === bin.skuId);
        if (sku) {
          const newQtyStr = prompt(`Inventory Audit for ${sku.name} at Bin ${bin.label}:\nEnter physical count to adjust Warehouse Management System levels:`, sku.stock);
          if (newQtyStr !== null) {
            const newQty = parseInt(newQtyStr);
            if (!isNaN(newQty) && newQty >= 0) {
              const diff = newQty - sku.stock;
              sku.stock = newQty;
              addNotification(`Stock audit updated for ${sku.name}. Variance: ${diff > 0 ? '+' : ''}${diff}.`, diff !== 0 ? "amber" : "success");
              renderInventoryTable();
              renderWarehouseGrid();
              updateMetrics();
            }
          }
        }
      } else {
        showToast(`Audited bin ${bin.label} - generic stock correct.`, "success");
      }
    });

    grid.appendChild(element);
  });
}


// ── SYNCHRONIZE METRICS AND END OF DAY REPORT ──

function updateMetrics() {
  const data = window.warehouseData;

  // Calculators
  const totalOrders = stats.ordersTodayCount;
  const dispatched = stats.baseDispatchedCount;
  const packing = data.orders.filter(o => o.status === "Packing").length;
  const pending = data.orders.filter(o => o.status === "Pending Pick").length;
  
  // Calculate low stock metrics
  const criticalCount = data.skus.filter(s => s.stock <= s.reorder).length;
  const oosCount = data.skus.filter(s => s.stock === 0).length;
  const totalSkuCount = data.skus.length * 34; // scalable mock multiplier

  // Dispatch rate
  const dispatchRate = ((dispatched / totalOrders) * 100).toFixed(1);

  // Update Overview HTML metrics
  const overviewOrders = document.getElementById("overview-orders-count");
  if (overviewOrders) overviewOrders.textContent = totalOrders;
  
  const overviewDispatched = document.getElementById("overview-dispatched-count");
  if (overviewDispatched) overviewDispatched.textContent = dispatched;

  const overviewDispatchRate = document.getElementById("overview-dispatch-rate-delta");
  if (overviewDispatchRate) overviewDispatchRate.textContent = `↑ ${dispatchRate}% dispatch rate`;

  const overviewPending = document.getElementById("overview-pending-count");
  if (overviewPending) overviewPending.textContent = pending + packing;

  const overviewAlerts = document.getElementById("overview-alerts-count");
  if (overviewAlerts) overviewAlerts.textContent = criticalCount;

  // Update Dispatch HTML metrics
  const dispatchReady = document.getElementById("dispatch-ready-count");
  if (dispatchReady) dispatchReady.textContent = pending;

  const dispatchPacking = document.getElementById("dispatch-packing-count");
  if (dispatchPacking) dispatchPacking.textContent = packing;

  const dispatchPendingHandover = document.getElementById("dispatch-pending-handover-count");
  if (dispatchPendingHandover) dispatchPendingHandover.textContent = data.orders.filter(o => o.status === "Verifying" || o.status === "Packing").length + 2;

  const dispatchDispatched = document.getElementById("dispatch-dispatched-count");
  if (dispatchDispatched) dispatchDispatched.textContent = dispatched;

  const dispatchRateDelta = document.getElementById("dispatch-rate-delta");
  if (dispatchRateDelta) dispatchRateDelta.textContent = `↑ ${dispatchRate}%`;

  const dispatchQueueCount = document.getElementById("dispatch-queue-count");
  if (dispatchQueueCount) dispatchQueueCount.textContent = `${data.orders.filter(o => o.status !== 'Dispatched').length} pending fulfillment`;

  // Update Inventory HTML metrics
  const inventorySkus = document.getElementById("inventory-skus-count");
  if (inventorySkus) inventorySkus.textContent = totalSkuCount;

  const inventoryLow = document.getElementById("inventory-low-count");
  if (inventoryLow) inventoryLow.textContent = criticalCount;

  const inventoryOos = document.getElementById("inventory-oos-count");
  if (inventoryOos) inventoryOos.textContent = oosCount;

  // Update Zone progress bars in HTML
  // Mock fill based on stock
  const zoneAFill = document.getElementById("zone-a-fill");
  const zoneAPct = document.getElementById("zone-a-pct");
  if (zoneAFill && zoneAPct) {
    const stockPct = Math.min(100, Math.round(data.skus.filter(s => s.zone === 'A').reduce((sum, item) => sum + item.stock, 0) / 4.5));
    zoneAFill.style.width = `${stockPct}%`;
    zoneAPct.textContent = `${stockPct}%`;
  }
  const zoneBFill = document.getElementById("zone-b-fill");
  const zoneBPct = document.getElementById("zone-b-pct");
  if (zoneBFill && zoneBPct) {
    const stockPct = Math.min(100, Math.round(data.skus.filter(s => s.zone === 'B').reduce((sum, item) => sum + item.stock, 0) / 6.8));
    zoneBFill.style.width = `${stockPct}%`;
    zoneBPct.textContent = `${stockPct}%`;
  }
  const zoneCFill = document.getElementById("zone-c-fill");
  const zoneCPct = document.getElementById("zone-c-pct");
  if (zoneCFill && zoneCPct) {
    const stockPct = Math.min(100, Math.round(data.skus.filter(s => s.zone === 'C').reduce((sum, item) => sum + item.stock, 0) / 1.5));
    zoneCFill.style.width = `${stockPct}%`;
    zoneCPct.textContent = `${stockPct}%`;
  }

  // Update Charts via global callback
  updateChartsData(dispatched, packing, pending);

  // Regenerate End of Day Text report area
  const eodReportElement = document.querySelector(".eod-report");
  if (eodReportElement) {
    const criticalProducts = data.skus.filter(s => s.stock <= s.reorder && s.stock > 0).map(s => s.name).slice(0, 3).join(", ");
    const oosProducts = data.skus.filter(s => s.stock === 0).map(s => s.name).slice(0, 3).join(", ");
    
    const inboundGRNLines = data.inboundGRNs.map(g => {
      return `  - ${g.grn} from ${g.supplier}: Expected ${g.expected}, Received ${g.received} (${g.status})`;
    }).join("\n");

    eodReportElement.textContent = `DIVINE HINDU — DAILY WAREHOUSE REPORT
Date: June 19, 2025  |  Ops Team  |  7:00 PM

ORDERS
  Total received:   ${totalOrders}
  Dispatched:       ${dispatched}  (${dispatchRate}%)
  Carry forward:    ${totalOrders - dispatched}

INBOUND TODAY
${inboundGRNLines}

STOCK ALERTS
  Out of Stock: ${oosProducts || "None"}
  Low Stock:    ${criticalProducts || "None"}

ISSUES TODAY
  - Wrong label on #DH-18198 — caught at verification ✓
  - VRN-0843 partial rejection — supplier debit note raised

TOMORROW FULFILLMENT PRIORITIES
  - Priority dispatch of ${totalOrders - dispatched} carry-forward orders by 12 PM
  - Purchase orders trigger for low stock products
  - Shiprocket courier handover: scheduled at 4:00 PM`;
  }
}
