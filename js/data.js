// Data models and static data for Divine Hindu Warehouse Dashboard

const warehouseData = {
  skus: [
    { id: "DH-001", name: "Premium Brass Diya Set", category: "Puja Essentials", zone: "A", bin: "A-01-04", stock: 12, reorder: 30, velocity: 14, unitPrice: 350 },
    { id: "DH-002", name: "Sandalwood Incense Sticks", category: "Incense", zone: "B", bin: "B-03-12", stock: 180, reorder: 50, velocity: 45, unitPrice: 120 },
    { id: "DH-003", name: "Asthadhatu Lakshmi Idol", category: "Idols", zone: "C", bin: "C-02-01", stock: 8, reorder: 10, velocity: 4, unitPrice: 1250 },
    { id: "DH-004", name: "Pooja Thali Set (Stainless Steel)", category: "Puja Essentials", zone: "A", bin: "A-02-02", stock: 45, reorder: 25, velocity: 8, unitPrice: 580 },
    { id: "DH-005", name: "Original 5-Mukhi Rudraksha Mala", category: "Spiritual Wear", zone: "C", bin: "C-01-05", stock: 0, reorder: 15, velocity: 6, unitPrice: 450 },
    { id: "DH-006", name: "Premium Dhoop Cones", category: "Incense", zone: "B", bin: "B-01-08", stock: 210, reorder: 40, velocity: 30, unitPrice: 95 },
    { id: "DH-007", name: "Ganesha Brass Idol (Medium)", category: "Idols", zone: "C", bin: "C-02-04", stock: 5, reorder: 5, velocity: 2, unitPrice: 1800 },
    { id: "DH-008", name: "Gangajal Holy Water (250ml)", category: "Puja Essentials", zone: "B", bin: "B-04-02", stock: 95, reorder: 30, velocity: 15, unitPrice: 60 },
    { id: "DH-009", name: "Pure Camphor Tablets (Pack of 4)", category: "Puja Essentials", zone: "A", bin: "A-01-09", stock: 35, reorder: 40, velocity: 22, unitPrice: 150 },
    { id: "DH-010", name: "Copper Lota (Chambu)", category: "Puja Essentials", zone: "B", bin: "B-02-06", stock: 0, reorder: 10, velocity: 3, unitPrice: 280 }
  ],

  inboundGRNs: [
    { grn: "GRN-2025-0841", supplier: "Shri Crafts Pvt Ltd", skuCount: 12, expected: 400, received: 398, status: "Passed", variance: -2 },
    { grn: "GRN-2025-0842", supplier: "Om Incense Works", skuCount: 5, expected: 600, received: 600, status: "Passed", variance: 0 },
    { grn: "GRN-2025-0843", supplier: "Vrindavan Idols Co.", skuCount: 8, expected: 200, received: 149, status: "Rejected (Partial)", variance: -51 },
    { grn: "GRN-2025-0844", supplier: "Shri Crafts Pvt Ltd", skuCount: 3, expected: 120, received: 120, status: "Quality Control Pending", variance: null },
    { grn: "GRN-2025-0845", supplier: "Puja Essentials Hub", skuCount: 6, expected: 100, received: 100, status: "Passed", variance: 0 }
  ],

  orders: [
    { id: "#DH-18201", sku: "DH-001", product: "Premium Brass Diya Set", qty: 2, bin: "A-01-04", courier: "Shiprocket", status: "Pending Pick", progress: 0 },
    { id: "#DH-18202", sku: "DH-002", product: "Sandalwood Incense Sticks", qty: 5, bin: "B-03-12", courier: "Delhivery", status: "Pending Pick", progress: 0 },
    { id: "#DH-18203", sku: "DH-004", product: "Pooja Thali Set", qty: 1, bin: "A-02-02", courier: "Shiprocket", status: "Pending Pick", progress: 0 },
    { id: "#DH-18204", sku: "DH-006", product: "Premium Dhoop Cones", qty: 3, bin: "B-01-08", courier: "Shiprocket", status: "Packing", progress: 50 },
    { id: "#DH-18205", sku: "DH-008", product: "Gangajal Holy Water", qty: 2, bin: "B-04-02", courier: "Delhivery", status: "Dispatched", progress: 100 },
    { id: "#DH-18206", sku: "DH-001", product: "Premium Brass Diya Set", qty: 1, bin: "A-01-04", courier: "Shiprocket", status: "Dispatched", progress: 100 },
    { id: "#DH-18207", sku: "DH-003", product: "Asthadhatu Lakshmi Idol", qty: 1, bin: "C-02-01", courier: "Delhivery", status: "Dispatched", progress: 100 },
    { id: "#DH-18208", sku: "DH-009", product: "Pure Camphor Tablets", qty: 4, bin: "A-01-09", courier: "Shiprocket", status: "Packing", progress: 50 },
    { id: "#DH-18209", sku: "DH-002", product: "Sandalwood Incense Sticks", qty: 10, bin: "B-03-12", courier: "Shiprocket", status: "Dispatched", progress: 100 },
    { id: "#DH-18210", sku: "DH-006", product: "Premium Dhoop Cones", qty: 1, bin: "B-01-08", courier: "Delhivery", status: "Pending Pick", progress: 0 }
  ],

  workflowSteps: [
    {
      step: 1,
      title: "Stock Receiving (Inbound)",
      desc: "Unloading courier vehicles. Cross-verifying Supplier Invoice/Delivery Challan against Purchase Order. Checking external box damages.",
      tags: ["Supplier Purchase Order Verification", "Unloading Checklist", "Inbound Dock Gate-In"]
    },
    {
      step: 2,
      title: "Quantity & Quality Check (Quality Assurance & Control)",
      desc: "Opening cartons, item counting. Physical quality inspect: checking for cracks in brass, chips in idols, moisture in incense, glass leakage. Separating rejected items to Quarantine Zone (Zone E).",
      tags: ["Quality Check Checklist", "Variance Logging", "Quarantine Hold"]
    },
    {
      step: 3,
      title: "SKU Entry & Labeling",
      desc: "Logging received quantities into the Warehouse Management System. Generating and printing unique barcode labels (SKU + Batch No). Applying physical barcode labels to individual retail boxes.",
      tags: ["Warehouse System Gate-entry", "Thermal Barcode Printer", "Batch Code Mapping"]
    },
    {
      step: 4,
      title: "Storage & Putaway Organization",
      desc: "Scanning barcode and assigning bin location. Sorting storage by ABC velocity logic (A: Fast moving near dispatch, B: Medium, C: Slow/Fragile on upper racks). Updating digital bin locations.",
      tags: ["ABC Analysis", "Bin Tagging (Zone-Aisle-Shelf-Bin)", "Putaway List Scan"]
    },
    {
      step: 5,
      title: "Picking (First In First Out System)",
      desc: "Orders sync from Shopify. Batch pick-lists generated, grouped, and sorted by shortest walking path in bins. Pickers scan shelf bin and item barcode to confirm picking correctness.",
      tags: ["Shopify Sync", "Shortest Path Routing", "Bin Barcode Scan"]
    },
    {
      step: 6,
      title: "Packing & Sorting",
      desc: "Items brought to Pack Stations. Select package size (Corrugated boxes for Brass/Idols, bubble pouches for incense/malas). Scan items to match against invoice packing slip. Add packing slips, flyers, and seal box.",
      tags: ["Box/Pouch Optimization", "Bubble wrap wrapping", "Security tape seal"]
    },
    {
      step: 7,
      title: "Final Verification & Weight Check",
      desc: "Scanning package barcode. System compares actual scale weight vs expected SKU weight (variance should be <5%). Printing and pasting shipping label (Airlines / Road cargo routing barcodes).",
      tags: ["Weight Scale Integration", "Anti-mismatch scan", "Shipping Label Print"]
    },
    {
      step: 8,
      title: "Courier/Logistics Handover",
      desc: "Sorting packages by courier partner (Shiprocket, Delhivery, Bluedart, Speed Post). Handover manifest generation and physical scanning by courier driver. Live tracking status update in Enterprise Resource Planning system.",
      tags: ["Courier Manifest", "Handover Scan", "Eway Bill Logging"]
    },
    {
      step: 9,
      title: "End of Day Auditing & Stock Count",
      desc: "Daily inventory reconciliation (System stock vs Physical counts in selected aisles). High-velocity SKUs cycle counted daily, slow-velocity counted weekly. Variance adjustment reporting.",
      tags: ["Cycle Counting", "System Reconciliation", "End of Day Stock Audit"]
    }
  ],

  toolsStack: [
    { icon: "[ERP]", name: "Zoho Inventory / Enterprise Resource Planning", role: "Central Warehouse Management System, inventory levels, Purchase Orders & Goods Received Notes logging." },
    { icon: "[Cart]", name: "Shopify / WooCommerce", role: "Frontend store channel feeding orders to fulfillment." },
    { icon: "[Ship]", name: "Shiprocket API", role: "Logistics aggregator matching rates & generating shipping labels." },
    { icon: "[Label]", name: "TVS LP 46 Neo / Zebra", role: "Thermal printer for quick barcode & shipping label printing." },
    { icon: "[Scan]", name: "Rugged Barcode Scanners", role: "Handheld Bluetooth scanners used for receiving, picking & packing." },
    { icon: "[Scale]", name: "Digital Weighing Scales", role: "USB-connected scales at verification to auto-feed package weights." }
  ],

  challenges: [
    {
      class: "",
      title: "Inventory Stock Mismatch",
      desc: "Discrepancies between website stock and physical warehouse count leading to unfulfilled orders.",
      solution: "Mandatory barcode scanning at storage putaway and picking. Daily 15-minute cycle counts of top 10 selling SKUs."
    },
    {
      class: "amber",
      title: "Wrong Item Dispatched",
      desc: "Packers putting wrong items (e.g., wrong deity idol or incorrect size) in boxes.",
      solution: "Barcode verification scan at packing station. The shipping label printing is blocked until all item barcodes match the order items."
    },
    {
      class: "blue",
      title: "Logistics Handover Mismatch",
      desc: "Disagreements with courier staff regarding the number of packets handed over.",
      solution: "Digital Courier Manifest system. Courier driver must scan each order on their handheld device, auto-generating a timestamped handover confirmation receipt."
    },
    {
      class: "green",
      title: "Fragile Item Breakage (Brass/Ceramics)",
      desc: "Damage to high-value items during transit.",
      solution: "Standardized 3-layer packaging: item-level bubble wrapping, corrugated box, filled with air pillows. Fragile warning labels pasted automatically."
    }
  ],

  rolloutSteps: [
    {
      step: 1,
      title: "Phase 1: Foundation (Weeks 1-2)",
      desc: "Define shelf layouts, zones A/B/C. Assign physical bin barcode tags. Stick retail barcode labels on all current shelf products. Setup basic Zoho inventory integrations.",
      tags: ["Bin Mapping", "Label Printing", "Warehouse Management System Setup"]
    },
    {
      step: 2,
      title: "Phase 2: Scanning & Verification (Weeks 3-4)",
      desc: "Implement mandatory barcode scanning for picking and packing. Connect weighing scales at the pack station. Roll out the anti-mismatch barcode verification step.",
      tags: ["Scanner Deployment", "Quality Control Checkpoints", "Weight Verification"]
    },
    {
      step: 3,
      title: "Phase 3: Automation & Scale (Weeks 5-6)",
      desc: "API integration with Shiprocket for courier auto-assignment and manifest generation. Live dashboards for End of Day metrics. Launch daily cycle count routines.",
      tags: ["Shiprocket API", "Auto-Manifesting", "End of Day Dashboards"]
    }
  ]
};

// Expose warehouseData to window
window.warehouseData = warehouseData;
