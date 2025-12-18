if (localStorage.getItem("loggedIn") !== "yes") {
  window.location.href = "index.html";
}

const API = "PASTE_YOUR_WEB_APP_URL_HERE";
let inventoryData = [];

loadInventory();
loadNotifications();
loadStats();

// Load inventory
async function loadInventory() {
  const res = await fetch(API + "?action=inventory");
  inventoryData = await res.json();
  renderInventory();
  populateSelectors();
}

// Render inventory
function renderInventory() {
  const div = document.getElementById("inventory");
  div.innerHTML = "";
  inventoryData.slice(1).forEach(r => {
    const out = r[3] == 0 ? "out" : "";
    div.innerHTML += `
      <div class="item ${out}">
        ${r[0]} | ${r[1]} | ${r[2]} — Qty: ${r[3]}
      </div>`;
  });
}

// Dropdowns
function populateSelectors() {
  const part = document.getElementById("partType");
  const sub = document.getElementById("subType");
  const model = document.getElementById("model");

  const parts = [...new Set(inventoryData.slice(1).map(r => r[0]))];
  part.innerHTML = parts.map(p => `<option>${p}</option>`).join("");

  part.onchange = () => {
    const subs = inventoryData.filter(r => r[0] === part.value).map(r => r[1]);
    sub.innerHTML = [...new Set(subs)].map(s => `<option>${s}</option>`).join("");
    sub.onchange();
  };

  sub.onchange = () => {
    const models = inventoryData.filter(r =>
      r[0] === part.value && r[1] === sub.value
    ).map(r => r[2]);
    model.innerHTML = models.map(m => `<option>${m}</option>`).join("");
  };

  part.onchange();
}

// Save sale
async function saveSale() {
  const soldQty = +document.getElementById("soldQty").value;
  const sellPrice = +document.getElementById("sellPrice").value;
  const remarks = document.getElementById("remarks").value;

  const res = await fetch(API, {
    method: "POST",
    body: JSON.stringify({
      partType: partType.value,
      subType: subType.value,
      model: model.value,
      soldQty,
      sellPrice,
      remarks
    })
  });

  const r = await res.json();
  alert(r.success ? "Sale saved" : r.error);

  loadInventory();
  loadNotifications();
  loadStats();
}

// Notifications
async function loadNotifications() {
  const res = await fetch(API + "?action=notifications");
  const data = await res.json();
  const ul = document.getElementById("notifications");
  ul.innerHTML = "";
  data.forEach(i => {
    ul.innerHTML += `<li class="out">${i.partType} | ${i.subType} | ${i.model}</li>`;
  });
}

// Stats
async function loadStats() {
  const res = await fetch(API + "?action=stats");
  const s = await res.json();
  document.getElementById("today").innerHTML = `₹${s.today}<br><small>Today</small>`;
  document.getElementById("month").innerHTML = `₹${s.month}<br><small>Month</small>`;
  document.getElementById("year").innerHTML = `₹${s.year}<br><small>Year</small>`;
}

// Logout
function logout() {
  localStorage.removeItem("loggedIn");
  window.location.href = "index.html";
}