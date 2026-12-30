
let services = [
  {
    id: 1,
    name: "Bengkel & Tambal Ban Pak Slamet",
    category: "Tambal Ban",
    price: "Mulai Rp15.000",
    distance: 0.6,
    rating: 4.9,
    verifier: "RT 02 / RW 04 Pendrikan Kidul",
    phone: "6285349815775",
    emergency: true,
    note: "Siaga panggilan tambal ban motor bocor di area kos & kampus.",
    pos: { top: "30%", left: "35%" }
  },
  {
    id: 2,
    name: "Kunci Kilat Mas Hendra",
    category: "Tukang Kunci",
    price: "Mulai Rp25.000",
    distance: 1.1,
    rating: 4.8,
    verifier: "RT 05 / RW 02 Imam Bonjol",
    phone: "6285349815775",
    emergency: true,
    note: "Buka kunci kamar kos terkunci & duplikat kunci cepat.",
    pos: { top: "68%", left: "66%" }
  },
  {
    id: 3,
    name: "Angkut Barang Kos Mas Yoga",
    category: "Angkut Kos",
    price: "Mulai Rp50.000",
    distance: 1.8,
    rating: 4.9,
    verifier: "RT 01 / RW 03 Sekayu",
    phone: "6285349815775",
    emergency: false,
    note: "Pakai mobil pick-up kecil, cocok untuk pindahan dalam kota.",
    pos: { top: "24%", left: "72%" }
  },
  {
    id: 4,
    name: "Servis AC & Kipas Pak Rohman",
    category: "Servis AC",
    price: "Mulai Rp65.000",
    distance: 2.5,
    rating: 4.7,
    verifier: "RT 04 / RW 01 Miroto",
    phone: "6285349815775",
    emergency: false,
    note: "Cuci AC, tambah freon, dan perbaikan kipas angin kamar kos.",
    pos: { top: "74%", left: "26%" }
  }
];

let activeCategory = "Semua";
let emergencyOnly = false;
let maxRadius = 3;

let currentUser = JSON.parse(localStorage.getItem("sinibantu_user")) || null;
let orderHistory = JSON.parse(localStorage.getItem("sinibantu_history")) || [];

const serviceListEl = document.getElementById("serviceList");
const resultCountEl = document.getElementById("resultCount");
const searchInput = document.getElementById("searchInput");
const radiusSelect = document.getElementById("radiusSelect");
const emergencyToggle = document.getElementById("emergencyToggle");
const categoryChips = document.getElementById("categoryChips");
const mapPinsEl = document.getElementById("mapPins");
const modal = document.getElementById("detailModal");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModal");
const registerForm = document.getElementById("registerForm");
const userRegisterForm = document.getElementById("userRegisterForm");
const authCard = document.getElementById("authCard");
const profileView = document.getElementById("profileView");
const logoutBtn = document.getElementById("logoutBtn");
const headerLocation = document.getElementById("headerLocation");

// Buat elemen Toast Notification otomatis
const toastEl = document.createElement("div");
toastEl.className = "toast";
document.body.appendChild(toastEl);

let toastTimer;
function showToast(message, icon = "fa-circle-check") {
  clearTimeout(toastTimer);
  toastEl.innerHTML = `<i class="fa-solid ${icon}" style="color:#5eead4;"></i> ${message}`;
  toastEl.classList.add("show");
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function getFilteredServices() {
  const q = searchInput.value.toLowerCase().trim();
  return services.filter((item) => {
    const matchCat = activeCategory === "Semua" || item.category === activeCategory;
    const matchEmerg = !emergencyOnly || item.emergency;
    const matchRadius = item.distance <= maxRadius;
    const matchQuery =
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.verifier.toLowerCase().includes(q);
    return matchCat && matchEmerg && matchRadius && matchQuery;
  });
}

function renderServices() {
  const data = getFilteredServices();
  resultCountEl.textContent = `${data.length} layanan`;

  if (data.length === 0) {
    serviceListEl.innerHTML = `<p class="muted" style="text-align:center; padding:24px 0;">Tidak ada jasa yang sesuai filter di radius ${maxRadius} km.</p>`;
    return;
  }

  serviceListEl.innerHTML = data
    .map(
      (s, index) => `
      <article class="service-card" style="animation-delay: ${index * 0.08}s" onclick="openDetail(${s.id})">
        <div class="card-top">
          <div>
            <h3>${s.name}</h3>
            ${s.emergency ? `<span class="badge-emergency"><i class="fa-solid fa-bolt"></i> Siaga 24 Jam</span>` : ""}
          </div>
          <span class="badge-verified"><i class="fa-solid fa-circle-check"></i> RT/RW</span>
        </div>
        <div class="card-meta">
          <span><i class="fa-solid fa-tag"></i> ${s.category}</span>
          <span><i class="fa-solid fa-route"></i> ${s.distance} km</span>
          <span><i class="fa-solid fa-star" style="color:#f59e0b"></i> ${s.rating}</span>
        </div>
        <div class="card-footer">
          <span class="price">${s.price}</span>
          <span style="color:#17375e; font-weight:600;">Lihat Detail &rarr;</span>
        </div>
      </article>
    `
    )
    .join("");
}

function renderMapPins() {
  const data = getFilteredServices();
  mapPinsEl.innerHTML = data
    .map(
      (s, i) => `
      <div
        class="map-pin ${s.emergency ? "emergency" : ""}"
        style="top:${s.pos.top}; left:${s.pos.left}; animation-delay:${i * 0.35}s;"
        onclick="openDetail(${s.id})"
      >
        ${s.category} (${s.distance} km)
      </div>
    `
    )
    .join("");
}

function openDetail(id) {
  const s = services.find((item) => item.id === id);
  if (!s) return;

  const senderInfo = currentUser
    ? ` Saya ${currentUser.name} (${currentUser.address}).`
    : "";
  const waMessage = encodeURIComponent(
    `Halo ${s.name}, saya menemukan kontak Anda di SiniBantu dan butuh bantuan ${s.category}.${senderInfo}`
  );

  modalBody.innerHTML = `
    <span class="badge-verified"><i class="fa-solid fa-shield-halved"></i> Terverifikasi ${s.verifier}</span>
    <h2 style="margin-top:8px; color:#17375e;">${s.name}</h2>
    ${s.emergency ? `<span class="badge-emergency"><i class="fa-solid fa-bolt"></i> Layanan Darurat 24 Jam</span>` : ""}
    <div class="modal-info">
      <p><strong>Kategori:</strong> ${s.category}</p>
      <p><strong>Estimasi Tarif Dasar:</strong> ${s.price}</p>
      <p><strong>Jarak:</strong> ${s.distance} km dari lokasimu</p>
      <p><strong>Rating Tetangga:</strong> ${s.rating} / 5.0</p>
      <p><strong>Catatan:</strong> ${s.note}</p>
    </div>
    <a class="btn-primary" href="https://wa.me/${s.phone}?text=${waMessage}" target="_blank" rel="noopener" onclick="saveHistory('${s.name.replace(/'/g, "\\'")}', '${s.category}')">
      <i class="fa-brands fa-whatsapp"></i> Hubungi via WhatsApp
    </a>
  `;
  modal.classList.remove("hidden");
}

function saveHistory(name, category) {
  const time = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  orderHistory.unshift({ name, category, time });
  if (orderHistory.length > 5) orderHistory.pop();
  localStorage.setItem("sinibantu_history", JSON.stringify(orderHistory));
  renderProfile();
  showToast(`Membuka WhatsApp ${name}`);
}

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

function renderProfile() {
  if (!currentUser) {
    authCard.classList.remove("hidden");
    profileView.classList.add("hidden");
    headerLocation.textContent = "Sekitar Kampus UDINUS, Semarang Tengah";
    return;
  }

  authCard.classList.add("hidden");
  profileView.classList.remove("hidden");
  document.getElementById("profileInitials").textContent = getInitials(currentUser.name);
  document.getElementById("profileName").textContent = currentUser.name;
  document.getElementById("profileRole").textContent = currentUser.role;
  document.getElementById("profilePhone").textContent = currentUser.phone;
  document.getElementById("profileAddress").textContent = currentUser.address;
  headerLocation.textContent = currentUser.address;

  const historyList = document.getElementById("historyList");
  if (orderHistory.length === 0) {
    historyList.innerHTML = `<li class="muted">Belum ada layanan yang dihubungi.</li>`;
  } else {
    historyList.innerHTML = orderHistory
      .map(
        (h) => `
        <li class="history-item">
          <span><strong>${h.name}</strong> (${h.category})</span>
          <span class="muted" style="margin:0;">${h.time}</span>
        </li>
      `
      )
      .join("");
  }
}

closeModalBtn.addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});

searchInput.addEventListener("input", () => { renderServices(); renderMapPins(); });
radiusSelect.addEventListener("change", (e) => {
  maxRadius = parseFloat(e.target.value);
  renderServices();
  renderMapPins();
  showToast(`Radius pencarian diubah ke ${maxRadius} km`, "fa-location-crosshairs");
});
emergencyToggle.addEventListener("click", () => {
  emergencyOnly = !emergencyOnly;
  emergencyToggle.classList.toggle("active", emergencyOnly);
  emergencyToggle.querySelector(".pill-toggle").textContent = emergencyOnly ? "ON" : "OFF";
  renderServices();
  renderMapPins();
  showToast(emergencyOnly ? "Menampilkan jasa siaga 24 jam" : "Menampilkan semua jasa", "fa-bolt");
});
categoryChips.addEventListener("click", (e) => {
  if (!e.target.classList.contains("chip")) return;
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  e.target.classList.add("active");
  activeCategory = e.target.dataset.cat;
  renderServices();
  renderMapPins();
});

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.target).classList.add("active");
    if (btn.dataset.target === "tab-map") renderMapPins();
    if (btn.dataset.target === "tab-profile") renderProfile();
  });
});

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const newService = {
    id: Date.now(),
    name: document.getElementById("mName").value.trim(),
    category: document.getElementById("mCategory").value,
    price: document.getElementById("mPrice").value.trim(),
    distance: parseFloat(document.getElementById("mDist").value),
    rating: 5.0,
    verifier: document.getElementById("mVerifier").value.trim(),
    phone: document.getElementById("mPhone").value.trim(),
    emergency: document.getElementById("mEmergency").checked,
    note: "Mitra baru terdaftar melalui aplikasi SiniBantu.",
    pos: {
      top: `${20 + Math.floor(Math.random() * 55)}%`,
      left: `${20 + Math.floor(Math.random() * 55)}%`
    }
  };
  services.unshift(newService);
  registerForm.reset();
  document.querySelector('.nav-item[data-target="tab-home"]').click();
  renderServices();
  renderMapPins();
  showToast("Mitra baru berhasil ditambahkan!");
});

userRegisterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  currentUser = {
    name: document.getElementById("uName").value.trim(),
    phone: document.getElementById("uPhone").value.trim(),
    role: document.getElementById("uRole").value,
    address: document.getElementById("uAddress").value.trim()
  };
  localStorage.setItem("sinibantu_user", JSON.stringify(currentUser));
  userRegisterForm.reset();
  renderProfile();
  showToast(`Selamat datang, ${currentUser.name}!`, "fa-user-check");
});

logoutBtn.addEventListener("click", () => {
  if (!confirm("Keluar dari profil saat ini?")) return;
  currentUser = null;
  localStorage.removeItem("sinibantu_user");
  renderProfile();
  showToast("Berhasil keluar dari akun", "fa-right-from-bracket");
});

renderServices();
renderMapPins();
renderProfile();
