// Backend API Base URL
const API_BASE_URL = "https://vehicle-service-booking-garage.onrender.com";

// Read saved authentication data
const token = localStorage.getItem("token");
let currentUser = null;

try {
    currentUser = JSON.parse(localStorage.getItem("user"));
} catch {
    currentUser = null;
}

const isLoggedIn = Boolean(token && currentUser && currentUser.role);

// Crisp inline SVG icons (zero external icon library)
const ICONS = {
    dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    car: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`,
    bay: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-8h6v8"/></svg>`,
    report: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    payment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
    revenue: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    feedback: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
};

// Views & DOM Elements
const landingView = document.getElementById("landingView");
const dashboardView = document.getElementById("dashboardView");
const landingServicesGrid = document.getElementById("landingServicesGrid");

const sidebar = document.getElementById("sidebar");
const dashboardMain = document.getElementById("dashboardMain");
const sidebarOverlay = document.getElementById("sidebarOverlay");
const sidebarRoleTag = document.getElementById("sidebarRoleTag");
const sidebarNav = document.getElementById("sidebarNav");
const menuToggleBtn = document.getElementById("menuToggleBtn");
const logoutBtn = document.getElementById("logoutBtn");
const pageTitle = document.getElementById("pageTitle");
const topbarUserName = document.getElementById("topbarUserName");
const topbarUserRole = document.getElementById("topbarUserRole");
const topbarAvatar = document.getElementById("topbarAvatar");
const contentArea = document.getElementById("contentArea");

// Helper: escape HTML so database text is displayed safely
function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Helper: format currency (INR)
function formatCurrency(amount) {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

// Helper: status badge
function statusBadge(status) {
    const safe = escapeHtml(status || "unknown");
    const label = safe.replace(/_/g, " ");
    return `<span class="status-badge status-${safe}">${label}</span>`;
}

// Helper: smooth animated counter for KPI stats
function animateCounters() {
    document.querySelectorAll("[data-count-target]").forEach((el) => {
        const target = Number(el.dataset.countTarget);
        const isCurrency = el.dataset.countCurrency === "true";

        if (Number.isNaN(target)) return;

        const duration = 650;
        const start = performance.now();

        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = Math.round(target * eased);
            el.textContent = isCurrency ? formatCurrency(value) : String(value);

            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    });
}

// =========================================================
// LANDING PAGE LOGIC (logged-out users)
// =========================================================

async function loadLandingServices() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/services`);
        const data = await response.json();
        const services = data.services || [];

        if (!response.ok || !data.success || services.length === 0) {
            landingServicesGrid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No services available right now. Please log in or start the backend server.</div>`;
            return;
        }

        landingServicesGrid.innerHTML = services.map((s) => `
            <div class="mini-card">
                <div class="mini-card-top">
                    <div class="mini-card-icon">${ICONS.wrench}</div>
                    <span class="meta-pill">${escapeHtml(s.estimated_duration || "-")} mins</span>
                </div>
                <h4>${escapeHtml(s.service_name)}</h4>
                <p>${escapeHtml(s.description || "Professional garage service")}</p>
                <div class="mini-card-price" style="margin-top: auto;">${formatCurrency(s.price)}</div>
            </div>
        `).join("");
    } catch {
        landingServicesGrid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">Unable to load live service pricing right now. Please try again shortly.</div>`;
    }
}

// =========================================================
// DASHBOARD HELPERS (logged-in users)
// =========================================================

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("activeDashboardSection");
    sessionStorage.removeItem("lastExportedReportFilename");
    window.location.href = "login.html";
}

async function apiFetch(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    if (response.status === 401) {
        logout();
        throw new Error("Session expired. Please log in again.");
    }

    const data = await response.json();

    if (!response.ok || data.success === false) {
        throw new Error(data.message || "Request failed. Please try again.");
    }

    return data;
}

const ADMIN_MENU = [
    { id: "overview", label: "Dashboard", icon: ICONS.dashboard },
    { id: "services", label: "Manage Services", icon: ICONS.wrench },
    { id: "mechanics", label: "Manage Mechanics", icon: ICONS.users },
    { id: "bays", label: "Manage Service Bays", icon: ICONS.bay },
    { id: "bookings", label: "Manage Bookings", icon: ICONS.calendar },
    { id: "reports", label: "Reports", icon: ICONS.report },
    { id: "feedback", label: "Customer Feedback", icon: ICONS.feedback },
    { id: "settings", label: "Account Settings", icon: ICONS.settings }
];

const CUSTOMER_MENU = [
    { id: "overview", label: "Dashboard", icon: ICONS.dashboard },
    { id: "vehicles", label: "My Vehicles", icon: ICONS.car },
    { id: "services", label: "Available Services", icon: ICONS.wrench },
    { id: "book", label: "Book a Service", icon: ICONS.plus },
    { id: "bookings", label: "My Bookings", icon: ICONS.calendar },
    { id: "payments", label: "Payment History", icon: ICONS.payment },
    { id: "feedback", label: "Feedback", icon: ICONS.feedback }
];

function setupHeader() {
    const displayName = currentUser.name || "User";
    topbarUserName.textContent = displayName;
    topbarUserRole.textContent = currentUser.role;
    topbarAvatar.textContent = displayName.charAt(0).toUpperCase();
    sidebarRoleTag.textContent = currentUser.role === "admin" ? "Admin Portal" : "Customer Portal";
}

function renderSidebar(activeId) {
    const menuItems = currentUser.role === "admin" ? ADMIN_MENU : CUSTOMER_MENU;

    sidebarNav.innerHTML = menuItems.map((item) => `
        <button
            type="button"
            class="nav-item ${item.id === activeId ? "active" : ""}"
            data-section="${item.id}"
            title="${item.label}"
        >
            <span class="nav-icon">${item.icon}</span>
            <span class="nav-label">${item.label}</span>
        </button>
    `).join("");

    sidebarNav.querySelectorAll(".nav-item").forEach((button) => {
        button.addEventListener("click", () => {
            const sectionId = button.dataset.section;
            closeMobileSidebar();
            loadSection(sectionId);
        });
    });
}

function closeMobileSidebar() {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("show");
}

// Collapsible sidebar works on both desktop and mobile
menuToggleBtn.addEventListener("click", () => {
    if (window.innerWidth <= 820) {
        sidebar.classList.toggle("open");
        sidebarOverlay.classList.toggle("show");
    } else {
        sidebar.classList.toggle("collapsed");
        dashboardMain.classList.toggle("expanded");
    }
});

sidebarOverlay.addEventListener("click", closeMobileSidebar);
logoutBtn.addEventListener("click", logout);

function setContent(html) {
    contentArea.innerHTML = `<div class="section-enter">${html}</div>`;
}

// =========================================================
// ADMIN SECTIONS
// =========================================================

async function renderAdminOverview() {
    pageTitle.textContent = "Admin Dashboard";
    setContent(`<div class="panel-card"><div class="empty-state">Loading dashboard summary...</div></div>`);

    let summaryHtml = `<div class="message-box show error">Unable to load dashboard summary.</div>`;
    let bookingsHtml = `<div class="empty-state">Unable to load recent bookings.</div>`;

    try {
        const data = await apiFetch("/api/dashboard/summary");
        const s = data.summary;

        summaryHtml = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon">${ICONS.users}</div>
                    <div>
                        <div class="stat-label">Total Customers</div>
                        <div class="stat-value" data-count-target="${s.total_customers}">0</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">${ICONS.car}</div>
                    <div>
                        <div class="stat-label">Total Vehicles</div>
                        <div class="stat-value" data-count-target="${s.total_vehicles}">0</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">${ICONS.calendar}</div>
                    <div>
                        <div class="stat-label">Total Bookings</div>
                        <div class="stat-value" data-count-target="${s.total_bookings}">0</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">${ICONS.revenue}</div>
                    <div>
                        <div class="stat-label">Total Revenue</div>
                        <div class="stat-value" data-count-target="${s.total_revenue}" data-count-currency="true">₹0</div>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        summaryHtml = `<div class="message-box show error">${escapeHtml(error.message)}</div>`;
    }

    try {
        const data = await apiFetch("/api/bookings/admin/all");
        const recent = (data.bookings || []).slice(0, 5);
        bookingsHtml = recent.length
            ? renderBookingsTable(recent, true)
            : `<div class="empty-state">No bookings found yet.</div>`;
    } catch (error) {
        bookingsHtml = `<div class="empty-state">${escapeHtml(error.message)}</div>`;
    }

    setContent(`
        <div class="welcome-banner">
            <div>
                <h2>Welcome back, ${escapeHtml(currentUser.name)}</h2>
                <p>Command center for garage bookings, mechanics, service bays, and real-time revenue.</p>
            </div>
            <button type="button" class="btn-hero-primary" onclick="loadSection('reports')">Export Report</button>
        </div>
        ${summaryHtml}
        <div class="panel-card">
            <div class="panel-header">
                <h3>Recent Bookings</h3>
                <button type="button" class="btn-secondary" onclick="loadSection('bookings')">View All Bookings</button>
            </div>
            ${bookingsHtml}
        </div>
    `);
    animateCounters();
}

// Cache for Admin Manage Bookings
let adminBookingsCache = [];
let adminAssignmentsMap = {};
let adminMechanicsCache = [];
let adminBaysCache = [];
let adminBookingFilter = "";

async function renderAdminBookings(statusMessage = "", statusType = "") {
    pageTitle.textContent = "Manage Bookings";
    setContent(`<div class="panel-card"><div class="empty-state">Loading bookings, mechanics, and service bays...</div></div>`);

    try {
        const query = adminBookingFilter ? `?status=${encodeURIComponent(adminBookingFilter)}` : "";
        const [bookingsRes, assignmentsRes, mechanicsRes, baysRes] = await Promise.all([
            apiFetch(`/api/bookings/admin/all${query}`),
            apiFetch("/api/garage/assignments"),
            apiFetch("/api/garage/mechanics"),
            apiFetch("/api/garage/bays")
        ]);

        adminBookingsCache = bookingsRes.bookings || [];
        adminMechanicsCache = mechanicsRes.mechanics || [];
        adminBaysCache = baysRes.bays || [];

        adminAssignmentsMap = {};
        (assignmentsRes.assignments || []).forEach((a) => {
            adminAssignmentsMap[a.booking_id] = a;
        });

        const rows = adminBookingsCache.map((b) => {
            const assignment = adminAssignmentsMap[b.id];
            const assignmentLabel = assignment
                ? `${escapeHtml(assignment.mechanic_name)} &bull; ${escapeHtml(assignment.bay_number)}`
                : `<span style="color: #64748b;">Unassigned</span>`;

            return `
                <tr>
                    <td><strong style="color: #f8fafc;">#${b.id}</strong></td>
                    <td>${escapeHtml(b.customer_name)}</td>
                    <td>${escapeHtml(b.vehicle_number)}</td>
                    <td>${escapeHtml(b.service_name)}</td>
                    <td>${escapeHtml(b.booking_date)} ${escapeHtml(b.booking_time)}</td>
                    <td><strong style="color: #38bdf8;">${formatCurrency(b.price)}</strong></td>
                    <td>${assignmentLabel}</td>
                    <td>${statusBadge(b.status)}</td>
                    <td>
                        <div class="table-actions">
                            <button type="button" class="btn-table" onclick="openBookingDetailsModal(${b.id})">View Details</button>
                            ${b.status === "pending" ? `
                                <button type="button" class="btn-table btn-table-approve" onclick="quickUpdateBookingStatus(${b.id}, 'approved')">Approve</button>
                                <button type="button" class="btn-table btn-table-reject" onclick="quickUpdateBookingStatus(${b.id}, 'rejected')">Reject</button>
                            ` : ""}
                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        setContent(`
            <div class="panel-card">
                <div class="panel-header">
                    <h3>All Bookings (${adminBookingsCache.length})</h3>
                    <div class="inline-select-row">
                        <select id="adminBookingFilterSelect" class="form-input filter-select" aria-label="Filter by status">
                            <option value="" ${adminBookingFilter === "" ? "selected" : ""}>All Statuses</option>
                            <option value="pending" ${adminBookingFilter === "pending" ? "selected" : ""}>Pending</option>
                            <option value="approved" ${adminBookingFilter === "approved" ? "selected" : ""}>Approved</option>
                            <option value="in_progress" ${adminBookingFilter === "in_progress" ? "selected" : ""}>In Progress</option>
                            <option value="completed" ${adminBookingFilter === "completed" ? "selected" : ""}>Completed</option>
                            <option value="cancelled" ${adminBookingFilter === "cancelled" ? "selected" : ""}>Cancelled</option>
                            <option value="rejected" ${adminBookingFilter === "rejected" ? "selected" : ""}>Rejected</option>
                        </select>
                        <button type="button" class="btn-secondary" onclick="renderAdminBookings()">Refresh</button>
                    </div>
                </div>

                <div id="adminBookingMessage" class="message-box ${statusMessage ? `show ${statusType}` : ""}" role="alert">${escapeHtml(statusMessage)}</div>

                ${adminBookingsCache.length ? `
                    <div class="table-wrap">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Customer</th>
                                    <th>Vehicle</th>
                                    <th>Service</th>
                                    <th>Date &amp; Time</th>
                                    <th>Price</th>
                                    <th>Assignment</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>${rows}</tbody>
                        </table>
                    </div>
                ` : `<div class="empty-state">No bookings found for the selected filter.</div>`}
            </div>
            <div id="bookingModalHost"></div>
        `);

        document.getElementById("adminBookingFilterSelect").addEventListener("change", (event) => {
            adminBookingFilter = event.target.value;
            renderAdminBookings();
        });
    } catch (error) {
        setContent(`<div class="panel-card"><div class="message-box show error">${escapeHtml(error.message)}</div></div>`);
    }
}

async function quickUpdateBookingStatus(bookingId, newStatus) {
    const label = newStatus.replace(/_/g, " ");
    const msgBox = document.getElementById("adminBookingMessage");

    if (newStatus === "rejected" && !window.confirm(`Reject booking #${bookingId}?`)) {
        return;
    }

    if (msgBox) {
        msgBox.textContent = `Updating booking #${bookingId} to ${label}...`;
        msgBox.className = "message-box show";
    }

    try {
        const data = await apiFetch(`/api/bookings/admin/${bookingId}/status`, {
            method: "PUT",
            body: JSON.stringify({ status: newStatus })
        });
        await renderAdminBookings(data.message || `Booking #${bookingId} marked as ${label}.`, "success");
    } catch (error) {
        if (msgBox) {
            msgBox.textContent = error.message;
            msgBox.className = "message-box show error";
        }
    }
}

function closeBookingModal() {
    const host = document.getElementById("bookingModalHost");
    if (host) host.innerHTML = "";
}

function openBookingDetailsModal(bookingId) {
    const booking = adminBookingsCache.find((b) => b.id === bookingId);
    const host = document.getElementById("bookingModalHost");
    if (!booking || !host) return;

    const assignment = adminAssignmentsMap[booking.id];
    const availableMechanics = adminMechanicsCache.filter((m) => m.availability === "available");
    const availableBays = adminBaysCache.filter((bay) => bay.status === "available");
    const canAssign = !assignment && !["completed", "cancelled", "rejected"].includes(booking.status);

    const mechanicOptions = availableMechanics.map((m) => `
        <option value="${m.id}">${escapeHtml(m.name)} — ${escapeHtml(m.specialization)} (${m.experience} yrs)</option>
    `).join("");

    const bayOptions = availableBays.map((bay) => `
        <option value="${bay.id}">${escapeHtml(bay.bay_number)} — ${escapeHtml(bay.bay_type)}</option>
    `).join("");

    host.innerHTML = `
        <div class="modal-backdrop" id="bookingModalBackdrop">
            <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalBookingTitle">
                <div class="modal-header">
                    <h3 id="modalBookingTitle">Booking #${booking.id} Details</h3>
                    <button type="button" class="modal-close-btn" id="closeBookingModalBtn" aria-label="Close modal">&times;</button>
                </div>

                <div id="modalMessage" class="message-box" role="alert"></div>

                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Customer</label>
                        <span>${escapeHtml(booking.customer_name)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Contact</label>
                        <span>${escapeHtml(booking.customer_email || "-")} &bull; ${escapeHtml(booking.customer_phone || "-")}</span>
                    </div>
                    <div class="detail-item">
                        <label>Vehicle</label>
                        <span>${escapeHtml(booking.vehicle_number)} — ${escapeHtml(booking.brand)} ${escapeHtml(booking.model)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Service &amp; Price</label>
                        <span>${escapeHtml(booking.service_name)} (${formatCurrency(booking.price)})</span>
                    </div>
                    <div class="detail-item">
                        <label>Scheduled Date &amp; Time</label>
                        <span>${escapeHtml(booking.booking_date)} at ${escapeHtml(booking.booking_time)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Current Status</label>
                        <span>${statusBadge(booking.status)}</span>
                    </div>
                    <div class="detail-item" style="grid-column: 1 / -1;">
                        <label>Problem Description</label>
                        <span>${escapeHtml(booking.problem_description || "No description provided.")}</span>
                    </div>
                </div>

                ${booking.status === "pending" ? `
                    <div class="modal-section">
                        <h4>Pending Approval</h4>
                        <div class="form-actions" style="margin-top: 0;">
                            <button type="button" class="btn-small-primary" id="modalApproveBtn">Approve Booking</button>
                            <button type="button" class="btn-danger-outline" id="modalRejectBtn">Reject Booking</button>
                        </div>
                    </div>
                ` : ""}

                <div class="modal-section">
                    <h4>Update Booking Status</h4>
                    <div class="inline-select-row">
                        <select id="modalStatusSelect" class="form-input">
                            <option value="pending" ${booking.status === "pending" ? "selected" : ""}>Pending</option>
                            <option value="approved" ${booking.status === "approved" ? "selected" : ""}>Approved</option>
                            <option value="in_progress" ${booking.status === "in_progress" ? "selected" : ""}>In Progress</option>
                            <option value="completed" ${booking.status === "completed" ? "selected" : ""}>Completed</option>
                            <option value="cancelled" ${booking.status === "cancelled" ? "selected" : ""}>Cancelled</option>
                            <option value="rejected" ${booking.status === "rejected" ? "selected" : ""}>Rejected</option>
                        </select>
                        <button type="button" class="btn-small-primary" id="modalSaveStatusBtn">Save Status</button>
                    </div>
                </div>

                <div class="modal-section">
                    <h4>Mechanic &amp; Service Bay Assignment</h4>
                    ${assignment ? `
                        <div class="detail-grid" style="margin-bottom: 0;">
                            <div class="detail-item">
                                <label>Assigned Mechanic</label>
                                <span>${escapeHtml(assignment.mechanic_name)} (${escapeHtml(assignment.specialization)})</span>
                            </div>
                            <div class="detail-item">
                                <label>Assigned Service Bay</label>
                                <span>${escapeHtml(assignment.bay_number)} — ${escapeHtml(assignment.bay_type)}</span>
                            </div>
                        </div>
                    ` : canAssign ? `
                        ${availableMechanics.length === 0 || availableBays.length === 0 ? `
                            <p style="color: #fcd34d; font-size: 0.88rem; margin-bottom: 0;">
                                ${availableMechanics.length === 0 ? "No available mechanics right now. " : ""}
                                ${availableBays.length === 0 ? "No available service bays right now." : ""}
                            </p>
                        ` : `
                            <div class="form-grid">
                                <div class="form-group" style="margin-bottom: 0;">
                                    <label for="modalMechanicSelect">Select Mechanic</label>
                                    <select id="modalMechanicSelect" class="form-input">
                                        <option value="">Choose available mechanic</option>
                                        ${mechanicOptions}
                                    </select>
                                </div>
                                <div class="form-group" style="margin-bottom: 0;">
                                    <label for="modalBaySelect">Select Service Bay</label>
                                    <select id="modalBaySelect" class="form-input">
                                        <option value="">Choose available bay</option>
                                        ${bayOptions}
                                    </select>
                                </div>
                            </div>
                            <div class="form-actions">
                                <button type="button" class="btn-small-primary" id="modalAssignBtn">Assign Mechanic &amp; Bay</button>
                            </div>
                        `}
                    ` : `
                        <p style="color: #8fa3bf; font-size: 0.88rem; margin-bottom: 0;">
                            Assignments are not allowed for bookings with status "${escapeHtml(booking.status)}".
                        </p>
                    `}
                </div>
            </div>
        </div>
    `;

    const modalMsg = document.getElementById("modalMessage");

    document.getElementById("closeBookingModalBtn").addEventListener("click", closeBookingModal);
    document.getElementById("bookingModalBackdrop").addEventListener("click", (event) => {
        if (event.target.id === "bookingModalBackdrop") closeBookingModal();
    });

    async function updateStatusFromModal(statusValue, btn) {
        btn.disabled = true;
        modalMsg.textContent = "Updating status...";
        modalMsg.className = "message-box show";

        try {
            const data = await apiFetch(`/api/bookings/admin/${booking.id}/status`, {
                method: "PUT",
                body: JSON.stringify({ status: statusValue })
            });
            closeBookingModal();
            await renderAdminBookings(data.message || `Booking #${booking.id} updated successfully.`, "success");
        } catch (error) {
            modalMsg.textContent = error.message;
            modalMsg.className = "message-box show error";
            btn.disabled = false;
        }
    }

    const approveBtn = document.getElementById("modalApproveBtn");
    const rejectBtn = document.getElementById("modalRejectBtn");
    if (approveBtn) approveBtn.addEventListener("click", () => updateStatusFromModal("approved", approveBtn));
    if (rejectBtn) rejectBtn.addEventListener("click", () => {
        if (window.confirm(`Reject booking #${booking.id}?`)) {
            updateStatusFromModal("rejected", rejectBtn);
        }
    });

    const saveStatusBtn = document.getElementById("modalSaveStatusBtn");
    saveStatusBtn.addEventListener("click", () => {
        const selected = document.getElementById("modalStatusSelect").value;
        updateStatusFromModal(selected, saveStatusBtn);
    });

    const assignBtn = document.getElementById("modalAssignBtn");
    if (assignBtn) {
        assignBtn.addEventListener("click", async () => {
            const mechanic_id = Number(document.getElementById("modalMechanicSelect").value);
            const bay_id = Number(document.getElementById("modalBaySelect").value);

            if (!mechanic_id || !bay_id) {
                modalMsg.textContent = "Please select both an available mechanic and an available service bay.";
                modalMsg.className = "message-box show error";
                return;
            }

            assignBtn.disabled = true;
            assignBtn.textContent = "Assigning...";

            try {
                const data = await apiFetch("/api/garage/assignments", {
                    method: "POST",
                    body: JSON.stringify({ booking_id: booking.id, mechanic_id, bay_id })
                });
                closeBookingModal();
                await renderAdminBookings(
                    data.message || `Mechanic and bay assigned to booking #${booking.id}.`,
                    "success"
                );
            } catch (error) {
                modalMsg.textContent = error.message;
                modalMsg.className = "message-box show error";
                assignBtn.disabled = false;
                assignBtn.textContent = "Assign Mechanic & Bay";
            }
        });
    }
}

async function renderAdminMechanics() {
    pageTitle.textContent = "Manage Mechanics";
    setContent(`<div class="panel-card"><div class="empty-state">Loading mechanics...</div></div>`);

    try {
        const data = await apiFetch("/api/garage/mechanics");
        const mechanics = data.mechanics || [];

        const cards = mechanics.map((m) => `
            <div class="mini-card">
                <div class="mini-card-top">
                    <div class="mini-card-icon">${ICONS.users}</div>
                    ${statusBadge(m.availability)}
                </div>
                <h4>${escapeHtml(m.name)}</h4>
                <p>${escapeHtml(m.specialization)}</p>
                <p style="margin-bottom: 0;">${m.experience} yrs exp &bull; ${escapeHtml(m.phone)}</p>
            </div>
        `).join("");

        setContent(`
            <div class="panel-card">
                <div class="panel-header">
                    <h3>Mechanics (${mechanics.length})</h3>
                </div>
                ${mechanics.length ? `<div class="cards-grid">${cards}</div>` : `<div class="empty-state">No mechanics added yet.</div>`}
            </div>
        `);
    } catch (error) {
        setContent(`<div class="panel-card"><div class="message-box show error">${escapeHtml(error.message)}</div></div>`);
    }
}

async function renderAdminBays() {
    pageTitle.textContent = "Manage Service Bays";
    setContent(`<div class="panel-card"><div class="empty-state">Loading service bays...</div></div>`);

    try {
        const data = await apiFetch("/api/garage/bays");
        const bays = data.bays || [];

        const cards = bays.map((b) => `
            <div class="mini-card">
                <div class="mini-card-top">
                    <div class="mini-card-icon">${ICONS.bay}</div>
                    ${statusBadge(b.status)}
                </div>
                <h4>${escapeHtml(b.bay_number)}</h4>
                <p style="margin-bottom: 0;">Type: ${escapeHtml(b.bay_type)}</p>
            </div>
        `).join("");

        setContent(`
            <div class="panel-card">
                <div class="panel-header">
                    <h3>Service Bays (${bays.length})</h3>
                </div>
                ${bays.length ? `<div class="cards-grid">${cards}</div>` : `<div class="empty-state">No service bays added yet.</div>`}
            </div>
        `);
    } catch (error) {
        setContent(`<div class="panel-card"><div class="message-box show error">${escapeHtml(error.message)}</div></div>`);
    }
}

let lastExportedReportFilename = sessionStorage.getItem("lastExportedReportFilename") || "";

function renderAdminReports() {
    pageTitle.textContent = "Reports";
    setContent(`
        <div class="panel-card">
            <div class="panel-header">
                <h3>Export Booking Report</h3>
                <span class="meta-pill">WriteStream &bull; ReadStream &bull; Buffer</span>
            </div>
            <p style="color: #8fa3bf; margin-bottom: 18px; max-width: 680px;">
                Generate a live booking report file from SQLite using Node.js <code>fs.createWriteStream()</code>,
                then download it via <code>fs.createReadStream().pipe()</code> or inspect it as a Node.js <code>Buffer</code>.
            </p>
            <button type="button" id="exportReportBtn" class="btn-small-primary">
                Generate Report
            </button>

            <div id="reportMessage" class="message-box" role="alert" style="margin-top: 16px;"></div>
            <div id="reportResult" style="margin-top: 16px;"></div>
            <div id="reportPreview" style="margin-top: 16px;"></div>
        </div>
    `);

    const exportBtn = document.getElementById("exportReportBtn");
    const msgBox = document.getElementById("reportMessage");
    const resultBox = document.getElementById("reportResult");
    const previewBox = document.getElementById("reportPreview");

    function showReportMsg(text, type) {
        msgBox.textContent = text;
        msgBox.className = `message-box show ${type}`;
    }

    async function handleDownloadReport(event) {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        const filename = lastExportedReportFilename || sessionStorage.getItem("lastExportedReportFilename") || "";
        if (!filename) {
            showReportMsg("Report filename is missing. Please generate a report first.", "error");
            return;
        }

        const activeToken = localStorage.getItem("token") || token;
        if (!activeToken) {
            showReportMsg("Authentication token is missing. Please log in again.", "error");
            logout();
            return;
        }

        const dlBtn = document.getElementById("downloadReportBtn");
        if (dlBtn) {
            dlBtn.disabled = true;
            dlBtn.textContent = "Downloading...";
        }

        try {
            const downloadUrl = `${API_BASE_URL}/api/reports/${encodeURIComponent(filename)}/download`;
            const response = await fetch(downloadUrl, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${activeToken}`
                }
            });

            if (response.status === 401) {
                showReportMsg("Session expired. Please log in again.", "error");
                logout();
                return;
            }

            if (!response.ok) {
                let errMsg = `Failed to download report (HTTP ${response.status}).`;
                try {
                    const errData = await response.json();
                    if (errData.message) errMsg = errData.message;
                } catch {}
                throw new Error(errMsg);
            }

            const blob = await response.blob();
            if (!blob || blob.size === 0) {
                throw new Error("Downloaded report file is empty.");
            }

            const objectUrl = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = objectUrl;
            anchor.download = filename;
            anchor.style.display = "none";
            document.body.appendChild(anchor);
            anchor.click();

            setTimeout(() => {
                if (anchor.parentNode) document.body.removeChild(anchor);
                URL.revokeObjectURL(objectUrl);
            }, 1500);

            showReportMsg(`Downloaded "${filename}" (${blob.size} bytes) successfully!`, "success");
        } catch (error) {
            console.error("Download Report Error:", error);
            showReportMsg(error.message || "Unable to download report.", "error");
        } finally {
            if (dlBtn) {
                dlBtn.disabled = false;
                dlBtn.textContent = "Download Report";
            }
        }
    }

    function renderReportActions(r) {
        const downloadPath = `/api/reports/${encodeURIComponent(r.filename)}/download`;
        const bufferPath = `/api/reports/${encodeURIComponent(r.filename)}/buffer`;

        resultBox.innerHTML = `
            <div class="detail-grid" style="margin-bottom: 14px;">
                <div class="detail-item">
                    <label>Generated Filename</label>
                    <span>${escapeHtml(r.filename)}</span>
                </div>
                <div class="detail-item">
                    <label>Bookings Included</label>
                    <span>${escapeHtml(r.booking_count ?? "—")}</span>
                </div>
                <div class="detail-item">
                    <label>File Size</label>
                    <span>${escapeHtml(r.size_bytes ?? "—")} bytes</span>
                </div>
                <div class="detail-item">
                    <label>Stream Endpoint</label>
                    <span style="font-size: 0.82rem; color: #38bdf8;">${escapeHtml(downloadPath)}</span>
                </div>
            </div>
            <div class="form-actions" style="margin-top: 0;">
                <button type="button" id="downloadReportBtn" class="btn-small-primary">Download Report</button>
                <button type="button" id="previewReportBtn" class="btn-secondary">Preview (Buffer)</button>
            </div>
        `;

        // Single handler bound via onclick so duplicate listeners can never attach
        const dlBtn = document.getElementById("downloadReportBtn");
        dlBtn.onclick = handleDownloadReport;

        const pvBtn = document.getElementById("previewReportBtn");
        pvBtn.onclick = async (event) => {
            if (event) {
                event.preventDefault();
                event.stopPropagation();
            }

            pvBtn.disabled = true;
            pvBtn.textContent = "Reading Buffer...";

            try {
                const bufRes = await apiFetch(bufferPath);
                const d = bufRes.data;

                previewBox.innerHTML = `
                    <div class="inline-form-card" style="margin-bottom: 0;">
                        <div class="panel-header" style="margin-bottom: 10px;">
                            <h4>Buffer Preview — ${escapeHtml(d.filename)}</h4>
                            <span class="meta-pill">isBuffer: ${d.is_buffer} &bull; ${d.byte_length} bytes</span>
                        </div>
                        <pre style="background: rgba(5, 10, 20, 0.8); border: 1px solid rgba(148,163,184,0.2); border-radius: 10px; padding: 14px; color: #e2e8f0; font-size: 0.82rem; overflow-x: auto; white-space: pre-wrap;">${escapeHtml(d.text_content)}</pre>
                    </div>
                `;
            } catch (error) {
                showReportMsg(error.message, "error");
            } finally {
                pvBtn.disabled = false;
                pvBtn.textContent = "Preview (Buffer)";
            }
        };
    }

    // Restore previously exported report filename if user stayed on/reloaded Reports
    if (lastExportedReportFilename) {
        renderReportActions({ filename: lastExportedReportFilename });
    }

    exportBtn.onclick = async (event) => {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        exportBtn.disabled = true;
        exportBtn.textContent = "Generating report...";
        msgBox.className = "message-box";
        resultBox.innerHTML = `<div class="empty-state">Generating booking report on server...</div>`;
        previewBox.innerHTML = "";

        try {
            const data = await apiFetch("/api/reports/export", { method: "POST" });
            const r = data && data.report ? data.report : null;

            if (!r || !r.filename) {
                throw new Error("Report was created, but no filename was returned by the server.");
            }

            lastExportedReportFilename = r.filename;
            sessionStorage.setItem("lastExportedReportFilename", r.filename);
            showReportMsg(data.message || "Booking report generated successfully!", "success");
            renderReportActions(r);
        } catch (error) {
            lastExportedReportFilename = "";
            sessionStorage.removeItem("lastExportedReportFilename");
            resultBox.innerHTML = "";
            showReportMsg(error.message, "error");
        } finally {
            exportBtn.disabled = false;
            exportBtn.textContent = "Generate Report";
        }
    };
}

// Admin Account Settings (Update Profile + Change Password)
async function renderAdminAccountSettings() {
    pageTitle.textContent = "Account Settings";
    setContent(`<div class="panel-card"><div class="empty-state">Loading account details...</div></div>`);

    try {
        const data = await apiFetch("/api/users/profile");
        const user = data.user || currentUser;

        setContent(`
            <div class="booking-layout">
                <div class="panel-card" style="margin-bottom: 0;">
                    <div class="panel-header">
                        <h3>Admin Profile Details</h3>
                        <span class="meta-pill">Role: ${escapeHtml(user.role)}</span>
                    </div>
                    <div id="profileSettingsMsg" class="message-box" role="alert"></div>
                    <form id="adminProfileForm" novalidate>
                        <div class="form-group">
                            <label for="adminName">Full Name *</label>
                            <input type="text" id="adminName" class="form-input" value="${escapeHtml(user.name)}" required>
                        </div>
                        <div class="form-group">
                            <label for="adminEmail">Email Address *</label>
                            <input type="email" id="adminEmail" class="form-input" value="${escapeHtml(user.email)}" required>
                        </div>
                        <div class="form-group">
                            <label for="adminPhone">Phone Number</label>
                            <input type="tel" id="adminPhone" class="form-input" value="${escapeHtml(user.phone || "")}">
                        </div>
                        <button type="submit" id="saveProfileBtn" class="btn-primary">Save Profile Changes</button>
                    </form>
                </div>

                <div class="panel-card" style="margin-bottom: 0;">
                    <div class="panel-header">
                        <h3>Change Password</h3>
                    </div>
                    <div id="passwordSettingsMsg" class="message-box" role="alert"></div>
                    <form id="adminPasswordForm" novalidate>
                        <div class="form-group">
                            <label for="currentPassword">Current Password *</label>
                            <input type="password" id="currentPassword" class="form-input" placeholder="Enter current password" autocomplete="current-password" required>
                        </div>
                        <div class="form-group">
                            <label for="newPassword">New Password *</label>
                            <input type="password" id="newPassword" class="form-input" placeholder="At least 6 characters" autocomplete="new-password" required>
                        </div>
                        <div class="form-group">
                            <label for="confirmNewPassword">Confirm New Password *</label>
                            <input type="password" id="confirmNewPassword" class="form-input" placeholder="Re-enter new password" autocomplete="new-password" required>
                        </div>
                        <button type="submit" id="savePasswordBtn" class="btn-primary">Update Password</button>
                    </form>
                </div>
            </div>
        `);

        // Handle Profile Update
        document.getElementById("adminProfileForm").addEventListener("submit", async (event) => {
            event.preventDefault();
            const msgBox = document.getElementById("profileSettingsMsg");
            const btn = document.getElementById("saveProfileBtn");

            const name = document.getElementById("adminName").value.trim();
            const email = document.getElementById("adminEmail").value.trim();
            const phone = document.getElementById("adminPhone").value.trim();

            if (!name || !email) {
                msgBox.textContent = "Name and email are required.";
                msgBox.className = "message-box show error";
                return;
            }

            btn.disabled = true;
            btn.textContent = "Saving...";

            try {
                const res = await apiFetch("/api/users/profile", {
                    method: "PUT",
                    body: JSON.stringify({ name, email, phone: phone || undefined })
                });

                currentUser = { ...currentUser, ...res.user };
                localStorage.setItem("user", JSON.stringify(currentUser));
                setupHeader();

                msgBox.textContent = res.message || "Profile updated successfully!";
                msgBox.className = "message-box show success";
            } catch (error) {
                msgBox.textContent = error.message;
                msgBox.className = "message-box show error";
            } finally {
                btn.disabled = false;
                btn.textContent = "Save Profile Changes";
            }
        });

        // Handle Password Change
        document.getElementById("adminPasswordForm").addEventListener("submit", async (event) => {
            event.preventDefault();
            const msgBox = document.getElementById("passwordSettingsMsg");
            const btn = document.getElementById("savePasswordBtn");

            const currentPassword = document.getElementById("currentPassword").value;
            const newPassword = document.getElementById("newPassword").value;
            const confirmNewPassword = document.getElementById("confirmNewPassword").value;

            if (!currentPassword || !newPassword || !confirmNewPassword) {
                msgBox.textContent = "All password fields are required.";
                msgBox.className = "message-box show error";
                return;
            }

            if (newPassword.length < 6) {
                msgBox.textContent = "New password must contain at least 6 characters.";
                msgBox.className = "message-box show error";
                return;
            }

            if (newPassword !== confirmNewPassword) {
                msgBox.textContent = "New password and confirmation do not match.";
                msgBox.className = "message-box show error";
                return;
            }

            btn.disabled = true;
            btn.textContent = "Updating...";

            try {
                const res = await apiFetch("/api/users/change-password", {
                    method: "PUT",
                    body: JSON.stringify({ currentPassword, newPassword })
                });

                document.getElementById("adminPasswordForm").reset();
                msgBox.textContent = res.message || "Password updated successfully!";
                msgBox.className = "message-box show success";
            } catch (error) {
                msgBox.textContent = error.message;
                msgBox.className = "message-box show error";
            } finally {
                btn.disabled = false;
                btn.textContent = "Update Password";
            }
        });
    } catch (error) {
        setContent(`<div class="panel-card"><div class="message-box show error">${escapeHtml(error.message)}</div></div>`);
    }
}

// =========================================================
// SHARED & CUSTOMER SECTIONS
// =========================================================

function renderBookingsTable(bookings, showCustomer) {
    const rows = bookings.map((b) => `
        <tr>
            <td><strong style="color: #f8fafc;">#${b.id}</strong></td>
            ${showCustomer ? `<td>${escapeHtml(b.customer_name)}</td>` : ""}
            <td>${escapeHtml(b.vehicle_number)}</td>
            <td>${escapeHtml(b.service_name)}</td>
            <td>${escapeHtml(b.booking_date)} ${escapeHtml(b.booking_time)}</td>
            <td><strong style="color: #38bdf8;">${formatCurrency(b.price)}</strong></td>
            <td>${statusBadge(b.status)}</td>
        </tr>
    `).join("");

    return `
        <div class="table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        ${showCustomer ? "<th>Customer</th>" : ""}
                        <th>Vehicle</th>
                        <th>Service</th>
                        <th>Date &amp; Time</th>
                        <th>Price</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
}

async function renderServicesSection(isAdmin) {
    pageTitle.textContent = isAdmin ? "Manage Services" : "Available Services";
    setContent(`<div class="panel-card"><div class="empty-state">Loading services...</div></div>`);

    try {
        const data = await apiFetch("/api/services");
        const services = data.services || [];

        const cards = services.map((s) => `
            <div class="mini-card">
                <div class="mini-card-top">
                    <div class="mini-card-icon">${ICONS.wrench}</div>
                    <span class="meta-pill">${s.estimated_duration || "-"} mins</span>
                </div>
                <h4>${escapeHtml(s.service_name)}</h4>
                <p>${escapeHtml(s.description || "Professional garage service")}</p>
                <div class="mini-card-price" style="margin-top: auto;">${formatCurrency(s.price)}</div>
            </div>
        `).join("");

        setContent(`
            <div class="panel-card">
                <div class="panel-header">
                    <h3>${isAdmin ? "Garage Services" : "Available Services"} (${services.length})</h3>
                </div>
                ${services.length ? `<div class="cards-grid">${cards}</div>` : `<div class="empty-state">No services available.</div>`}
            </div>
        `);
    } catch (error) {
        setContent(`<div class="panel-card"><div class="message-box show error">${escapeHtml(error.message)}</div></div>`);
    }
}

async function renderCustomerOverview() {
    pageTitle.textContent = "Customer Dashboard";
    setContent(`<div class="panel-card"><div class="empty-state">Loading your dashboard...</div></div>`);

    let vehiclesCount = 0;
    let bookingsCount = 0;
    let paymentsCount = 0;
    let servicesCount = 0;
    let recentBookingsHtml = `<div class="empty-state">Unable to load your bookings.</div>`;

    try {
        const [vehiclesRes, bookingsRes, paymentsRes, servicesRes] = await Promise.all([
            apiFetch("/api/vehicles"),
            apiFetch("/api/bookings"),
            apiFetch("/api/payments"),
            apiFetch("/api/services")
        ]);

        vehiclesCount = vehiclesRes.count ?? 0;
        bookingsCount = bookingsRes.count ?? 0;
        paymentsCount = paymentsRes.count ?? 0;
        servicesCount = servicesRes.count ?? 0;

        const recent = (bookingsRes.bookings || []).slice(0, 5);
        recentBookingsHtml = recent.length
            ? renderBookingsTable(recent, false)
            : `<div class="empty-state">You have no bookings yet.</div>`;
    } catch (error) {
        recentBookingsHtml = `<div class="message-box show error">${escapeHtml(error.message)}</div>`;
    }

    setContent(`
        <div class="welcome-banner">
            <div>
                <h2>Welcome, ${escapeHtml(currentUser.name)}</h2>
                <p>Manage your vehicles, explore signature garage services, and track every booking.</p>
            </div>
            <button type="button" class="btn-hero-primary" onclick="loadSection('vehicles')">Manage My Vehicles</button>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon">${ICONS.car}</div>
                <div>
                    <div class="stat-label">My Vehicles</div>
                    <div class="stat-value" data-count-target="${vehiclesCount}">0</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">${ICONS.calendar}</div>
                <div>
                    <div class="stat-label">My Bookings</div>
                    <div class="stat-value" data-count-target="${bookingsCount}">0</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">${ICONS.payment}</div>
                <div>
                    <div class="stat-label">Payments</div>
                    <div class="stat-value" data-count-target="${paymentsCount}">0</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">${ICONS.wrench}</div>
                <div>
                    <div class="stat-label">Available Services</div>
                    <div class="stat-value" data-count-target="${servicesCount}">0</div>
                </div>
            </div>
        </div>

        <div class="panel-card">
            <div class="panel-header">
                <h3>Recent Bookings</h3>
                <button type="button" class="btn-secondary" onclick="loadSection('bookings')">View All</button>
            </div>
            ${recentBookingsHtml}
        </div>
    `);
    animateCounters();
}

// =========================================================
// MY VEHICLES (Full Interactive CRUD with Studio Car Image)
// =========================================================

let customerVehiclesCache = [];

async function renderCustomerVehicles(statusMessage = "", statusType = "") {
    pageTitle.textContent = "My Vehicles";
    setContent(`<div class="panel-card"><div class="empty-state">Loading your vehicles...</div></div>`);

    try {
        const data = await apiFetch("/api/vehicles");
        const vehicles = data.vehicles || [];
        customerVehiclesCache = vehicles;

        const cards = vehicles.map((v) => `
            <div class="mini-card vehicle-card">
                <div class="vehicle-card-media">
                    <img src="images/vehicle-card.jpg" alt="${escapeHtml(v.brand)} ${escapeHtml(v.model)}">
                    <span class="meta-pill">${escapeHtml(v.vehicle_type)}</span>
                </div>
                <div class="vehicle-card-body">
                    <h4>${escapeHtml(v.vehicle_number)}</h4>
                    <p><strong style="color: #e2e8f0;">${escapeHtml(v.brand)} ${escapeHtml(v.model)}</strong></p>
                    <p style="margin-bottom: 14px;">Fuel: ${escapeHtml(v.fuel_type || "N/A")}</p>
                    <div class="card-actions">
                        <button type="button" class="btn-secondary" onclick="openVehicleForm(${v.id})">Edit</button>
                        <button type="button" class="btn-danger-outline" onclick="handleDeleteVehicle(${v.id})">Delete</button>
                    </div>
                </div>
            </div>
        `).join("");

        setContent(`
            <div class="panel-card">
                <div class="panel-header">
                    <h3>My Vehicles (${vehicles.length})</h3>
                    <button type="button" id="showAddVehicleBtn" class="btn-small-primary">+ Add Vehicle</button>
                </div>

                <div id="vehicleMessage" class="message-box ${statusMessage ? `show ${statusType}` : ""}" role="alert">${escapeHtml(statusMessage)}</div>

                <div id="vehicleFormContainer" style="display: none;"></div>

                ${vehicles.length
                    ? `<div class="cards-grid">${cards}</div>`
                    : `<div class="empty-state">No vehicles added yet. Click <strong>+ Add Vehicle</strong> to register your first vehicle.</div>`}
            </div>
        `);

        document.getElementById("showAddVehicleBtn").addEventListener("click", () => {
            openVehicleForm(null);
        });
    } catch (error) {
        setContent(`<div class="panel-card"><div class="message-box show error">${escapeHtml(error.message)}</div></div>`);
    }
}

function openVehicleForm(vehicleId) {
    const container = document.getElementById("vehicleFormContainer");
    const msgBox = document.getElementById("vehicleMessage");
    if (msgBox) {
        msgBox.className = "message-box";
        msgBox.textContent = "";
    }

    const existing = vehicleId
        ? customerVehiclesCache.find((v) => v.id === vehicleId)
        : null;
    const isEdit = Boolean(existing);

    container.style.display = "block";
    container.innerHTML = `
        <div class="inline-form-card">
            <h4>${isEdit ? `Edit Vehicle (${escapeHtml(existing.vehicle_number)})` : "Add New Vehicle"}</h4>
            <form id="vehicleForm" novalidate>
                <div class="form-grid">
                    <div class="form-group" style="margin-bottom: 0;">
                        <label for="vNumber">Vehicle Number *</label>
                        <input type="text" id="vNumber" class="form-input" placeholder="e.g. KA01AB1234" value="${isEdit ? escapeHtml(existing.vehicle_number) : ""}" required>
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <label for="vBrand">Brand *</label>
                        <input type="text" id="vBrand" class="form-input" placeholder="e.g. Hyundai" value="${isEdit ? escapeHtml(existing.brand) : ""}" required>
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <label for="vModel">Model *</label>
                        <input type="text" id="vModel" class="form-input" placeholder="e.g. i20" value="${isEdit ? escapeHtml(existing.model) : ""}" required>
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <label for="vType">Vehicle Type *</label>
                        <select id="vType" class="form-input" required>
                            <option value="">Select type</option>
                            <option value="Car" ${isEdit && existing.vehicle_type === "Car" ? "selected" : ""}>Car</option>
                            <option value="Bike" ${isEdit && existing.vehicle_type === "Bike" ? "selected" : ""}>Bike</option>
                            <option value="SUV" ${isEdit && existing.vehicle_type === "SUV" ? "selected" : ""}>SUV</option>
                            <option value="Van" ${isEdit && existing.vehicle_type === "Van" ? "selected" : ""}>Van</option>
                            <option value="Truck" ${isEdit && existing.vehicle_type === "Truck" ? "selected" : ""}>Truck</option>
                        </select>
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <label for="vFuel">Fuel Type (optional)</label>
                        <select id="vFuel" class="form-input">
                            <option value="">Select fuel type</option>
                            <option value="Petrol" ${isEdit && existing.fuel_type === "Petrol" ? "selected" : ""}>Petrol</option>
                            <option value="Diesel" ${isEdit && existing.fuel_type === "Diesel" ? "selected" : ""}>Diesel</option>
                            <option value="Electric" ${isEdit && existing.fuel_type === "Electric" ? "selected" : ""}>Electric</option>
                            <option value="CNG" ${isEdit && existing.fuel_type === "CNG" ? "selected" : ""}>CNG</option>
                            <option value="Hybrid" ${isEdit && existing.fuel_type === "Hybrid" ? "selected" : ""}>Hybrid</option>
                        </select>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="submit" id="saveVehicleBtn" class="btn-small-primary">${isEdit ? "Update Vehicle" : "Save Vehicle"}</button>
                    <button type="button" id="cancelVehicleBtn" class="btn-secondary">Cancel</button>
                </div>
            </form>
        </div>
    `;

    document.getElementById("cancelVehicleBtn").addEventListener("click", () => {
        container.style.display = "none";
        container.innerHTML = "";
    });

    document.getElementById("vehicleForm").addEventListener("submit", async (event) => {
        event.preventDefault();

        const vehicle_number = document.getElementById("vNumber").value.trim().toUpperCase();
        const brand = document.getElementById("vBrand").value.trim();
        const model = document.getElementById("vModel").value.trim();
        const vehicle_type = document.getElementById("vType").value.trim();
        const fuel_type = document.getElementById("vFuel").value.trim();

        if (!vehicle_number || !brand || !model || !vehicle_type) {
            msgBox.textContent = "Vehicle Number, Brand, Model, and Vehicle Type are required.";
            msgBox.className = "message-box show error";
            return;
        }

        const saveBtn = document.getElementById("saveVehicleBtn");
        saveBtn.disabled = true;
        saveBtn.textContent = isEdit ? "Updating..." : "Saving...";

        try {
            const payload = {
                vehicle_number,
                brand,
                model,
                vehicle_type,
                fuel_type: fuel_type || null
            };

            const data = isEdit
                ? await apiFetch(`/api/vehicles/${vehicleId}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                })
                : await apiFetch("/api/vehicles", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });

            await renderCustomerVehicles(data.message || "Vehicle saved successfully!", "success");
        } catch (error) {
            msgBox.textContent = error.message;
            msgBox.className = "message-box show error";
            saveBtn.disabled = false;
            saveBtn.textContent = isEdit ? "Update Vehicle" : "Save Vehicle";
        }
    });
}

async function handleDeleteVehicle(vehicleId) {
    const vehicle = customerVehiclesCache.find((v) => v.id === vehicleId);
    const label = vehicle ? `${vehicle.vehicle_number} (${vehicle.brand} ${vehicle.model})` : `vehicle #${vehicleId}`;

    if (!window.confirm(`Are you sure you want to delete ${label}?`)) {
        return;
    }

    const msgBox = document.getElementById("vehicleMessage");
    if (msgBox) {
        msgBox.textContent = "Deleting vehicle...";
        msgBox.className = "message-box show";
    }

    try {
        const data = await apiFetch(`/api/vehicles/${vehicleId}`, {
            method: "DELETE"
        });
        await renderCustomerVehicles(data.message || "Vehicle deleted successfully!", "success");
    } catch (error) {
        if (msgBox) {
            msgBox.textContent = error.message;
            msgBox.className = "message-box show error";
        }
    }
}

let customerBookingsCache = [];
let customerPaidBookingIds = new Set();

async function renderCustomerBookings(statusMessage = "", statusType = "") {
    pageTitle.textContent = "My Bookings";
    setContent(`<div class="panel-card"><div class="empty-state">Loading your bookings...</div></div>`);

    try {
        const [bookingsRes, paymentsRes] = await Promise.all([
            apiFetch("/api/bookings"),
            apiFetch("/api/payments")
        ]);

        const bookings = bookingsRes.bookings || [];
        const payments = paymentsRes.payments || [];
        customerBookingsCache = bookings;
        customerPaidBookingIds = new Set(
            payments
                .filter((p) => p.payment_status === "paid")
                .map((p) => Number(p.booking_id))
        );

        const rows = bookings.map((b) => {
            const isPaid = customerPaidBookingIds.has(Number(b.id));
            const canPay = b.status === "completed" && !isPaid;

            return `
                <tr>
                    <td><strong style="color: #f8fafc;">#${b.id}</strong></td>
                    <td>${escapeHtml(b.vehicle_number)}</td>
                    <td>${escapeHtml(b.service_name)}</td>
                    <td>${escapeHtml(b.booking_date)} ${escapeHtml(b.booking_time)}</td>
                    <td><strong style="color: #38bdf8;">${formatCurrency(b.price)}</strong></td>
                    <td>${statusBadge(b.status)}</td>
                    <td>${isPaid ? statusBadge("paid") : (b.status === "completed" ? `<span class="status-badge status-pending">Unpaid</span>` : `<span style="color:#64748b;">—</span>`)}</td>
                    <td>
                        <div class="table-actions">
                            ${canPay ? `<button type="button" class="btn-table btn-table-approve" onclick="openPaymentModal(${b.id})">Pay Now</button>` : ""}
                            ${isPaid ? `<button type="button" class="btn-table" onclick="openInvoiceModal(${b.id})">View Invoice</button>` : ""}
                            ${!canPay && !isPaid ? `<span style="color:#64748b; font-size:0.8rem;">—</span>` : ""}
                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        setContent(`
            <div class="panel-card">
                <div class="panel-header">
                    <h3>My Bookings (${bookings.length})</h3>
                    <button type="button" class="btn-secondary" onclick="renderCustomerBookings()">Refresh</button>
                </div>
                <div id="customerBookingMessage" class="message-box ${statusMessage ? `show ${statusType}` : ""}" role="alert">${escapeHtml(statusMessage)}</div>
                ${bookings.length ? `
                    <div class="table-wrap">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Vehicle</th>
                                    <th>Service</th>
                                    <th>Date &amp; Time</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Payment</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>${rows}</tbody>
                        </table>
                    </div>
                ` : `<div class="empty-state">You have no bookings yet.</div>`}
            </div>
            <div id="customerModalHost"></div>
        `);
    } catch (error) {
        setContent(`<div class="panel-card"><div class="message-box show error">${escapeHtml(error.message)}</div></div>`);
    }
}

function closeCustomerModal() {
    const host = document.getElementById("customerModalHost");
    if (host) host.innerHTML = "";
}

function openPaymentModal(bookingId) {
    const booking = customerBookingsCache.find((b) => Number(b.id) === Number(bookingId));
    const host = document.getElementById("customerModalHost");
    if (!booking || !host) return;

    host.innerHTML = `
        <div class="modal-backdrop" id="paymentModalBackdrop">
            <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="paymentModalTitle">
                <div class="modal-header">
                    <h3 id="paymentModalTitle">Demo Payment — Booking #${booking.id}</h3>
                    <button type="button" class="modal-close-btn" id="closePaymentModalBtn" aria-label="Close modal">&times;</button>
                </div>

                <div class="info-note" style="margin-bottom: 16px;">
                    This is an <strong>academic demo payment</strong> (no real payment gateway is charged, and no card numbers or CVV are requested or stored).
                </div>

                <div id="paymentModalMsg" class="message-box" role="alert"></div>

                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Booking ID</label>
                        <span>#${booking.id}</span>
                    </div>
                    <div class="detail-item">
                        <label>Vehicle</label>
                        <span>${escapeHtml(booking.vehicle_number)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Service Name</label>
                        <span>${escapeHtml(booking.service_name)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Amount to Pay</label>
                        <span style="color: #38bdf8;">${formatCurrency(booking.price)}</span>
                    </div>
                </div>

                <form id="demoPaymentForm" novalidate>
                    <div class="form-group">
                        <label for="payMethodSelect">Select Payment Method *</label>
                        <select id="payMethodSelect" class="form-input" required>
                            <option value="UPI">UPI</option>
                            <option value="Card">Card</option>
                            <option value="Cash">Cash</option>
                        </select>
                    </div>
                    <div class="form-actions">
                        <button type="submit" id="confirmPayBtn" class="btn-small-primary">Complete Demo Payment (${formatCurrency(booking.price)})</button>
                        <button type="button" id="cancelPayBtn" class="btn-secondary">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.getElementById("closePaymentModalBtn").addEventListener("click", closeCustomerModal);
    document.getElementById("cancelPayBtn").addEventListener("click", closeCustomerModal);
    document.getElementById("paymentModalBackdrop").addEventListener("click", (event) => {
        if (event.target.id === "paymentModalBackdrop") closeCustomerModal();
    });

    let isPaying = false;
    document.getElementById("demoPaymentForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        if (isPaying) return;

        const msgBox = document.getElementById("paymentModalMsg");
        const payBtn = document.getElementById("confirmPayBtn");
        const payment_method = document.getElementById("payMethodSelect").value;

        isPaying = true;
        payBtn.disabled = true;
        payBtn.textContent = "Processing demo payment...";

        try {
            const payRes = await apiFetch("/api/payments", {
                method: "POST",
                body: JSON.stringify({
                    booking_id: booking.id,
                    amount: Number(booking.price),
                    payment_method
                })
            });

            // Automatically generate invoice if one does not exist yet
            try {
                await apiFetch("/api/payments/invoices", {
                    method: "POST",
                    body: JSON.stringify({ booking_id: booking.id })
                });
            } catch {
                // Ignore if invoice already exists (409)
            }

            closeCustomerModal();
            await renderCustomerBookings(
                `${payRes.message || "Payment recorded successfully!"} Invoice is ready — click View Invoice.`,
                "success"
            );
        } catch (error) {
            msgBox.textContent = error.message;
            msgBox.className = "message-box show error";
            payBtn.disabled = false;
            payBtn.textContent = `Complete Demo Payment (${formatCurrency(booking.price)})`;
        } finally {
            isPaying = false;
        }
    });
}

async function openInvoiceModal(bookingId) {
    let host = document.getElementById("customerModalHost");
    if (!host) {
        host = document.createElement("div");
        host.id = "customerModalHost";
        contentArea.appendChild(host);
    }

    host.innerHTML = `
        <div class="modal-backdrop" id="invoiceModalBackdrop">
            <div class="modal-card" role="dialog" aria-modal="true">
                <div class="modal-header">
                    <h3>Loading Invoice...</h3>
                    <button type="button" class="modal-close-btn" onclick="closeCustomerModal()">&times;</button>
                </div>
                <div class="empty-state">Fetching invoice details...</div>
            </div>
        </div>
    `;

    try {
        let invoiceData;
        try {
            invoiceData = await apiFetch(`/api/payments/invoices/${bookingId}`);
        } catch {
            // If paid before an invoice was generated, generate it now
            invoiceData = await apiFetch("/api/payments/invoices", {
                method: "POST",
                body: JSON.stringify({ booking_id: Number(bookingId) })
            });
        }

        const inv = invoiceData.invoice;
        const formattedDate = inv.invoice_date ? new Date(inv.invoice_date).toLocaleString("en-IN") : "-";

        host.innerHTML = `
            <div class="modal-backdrop" id="invoiceModalBackdrop">
                <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="invoiceModalTitle">
                    <div class="modal-header">
                        <div>
                            <h3 id="invoiceModalTitle">AutoCare Garage — Invoice</h3>
                            <p style="color:#8fa3bf; font-size:0.84rem;">${escapeHtml(inv.invoice_number)}</p>
                        </div>
                        <button type="button" class="modal-close-btn" id="closeInvoiceModalBtn" aria-label="Close modal">&times;</button>
                    </div>

                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Invoice Number</label>
                            <span>${escapeHtml(inv.invoice_number)}</span>
                        </div>
                        <div class="detail-item">
                            <label>Invoice Date</label>
                            <span>${escapeHtml(formattedDate)}</span>
                        </div>
                        <div class="detail-item">
                            <label>Customer Details</label>
                            <span>${escapeHtml(inv.customer_name)}<br><small style="color:#8fa3bf;">${escapeHtml(inv.customer_email)} &bull; ${escapeHtml(inv.customer_phone || "-")}</small></span>
                        </div>
                        <div class="detail-item">
                            <label>Vehicle Details</label>
                            <span>${escapeHtml(inv.vehicle_number)}<br><small style="color:#8fa3bf;">${escapeHtml(inv.brand)} ${escapeHtml(inv.model)}</small></span>
                        </div>
                        <div class="detail-item">
                            <label>Booking ID</label>
                            <span>#${escapeHtml(inv.booking_id)}</span>
                        </div>
                        <div class="detail-item">
                            <label>Service</label>
                            <span>${escapeHtml(inv.service_name)}</span>
                        </div>
                        <div class="detail-item">
                            <label>Payment Method &amp; Status</label>
                            <span>${escapeHtml(inv.payment_method || "—")} &nbsp; ${statusBadge(inv.payment_status || "paid")}</span>
                        </div>
                        <div class="detail-item">
                            <label>Total Amount</label>
                            <span style="color:#38bdf8; font-size:1.15rem;">${formatCurrency(inv.total_amount)}</span>
                        </div>
                    </div>

                    ${inv.transaction_id ? `
                        <p style="color:#8fa3bf; font-size:0.82rem; margin-bottom:16px;">
                            Transaction ID: <strong style="color:#cbd5e1;">${escapeHtml(inv.transaction_id)}</strong> (Demo Transaction)
                        </p>
                    ` : ""}

                    <div class="form-actions">
                        <button type="button" id="downloadInvoiceBtn" class="btn-small-primary">Download Invoice</button>
                        <button type="button" class="btn-secondary" onclick="window.print()">Print</button>
                        <button type="button" class="btn-secondary" id="doneInvoiceBtn">Close</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById("closeInvoiceModalBtn").addEventListener("click", closeCustomerModal);
        document.getElementById("doneInvoiceBtn").addEventListener("click", closeCustomerModal);
        document.getElementById("invoiceModalBackdrop").addEventListener("click", (event) => {
            if (event.target.id === "invoiceModalBackdrop") closeCustomerModal();
        });

        document.getElementById("downloadInvoiceBtn").addEventListener("click", () => {
            const invoiceText = [
                "========================================",
                "         AUTOCARE GARAGE",
                "       SERVICE TAX INVOICE (DEMO)",
                "========================================",
                `Invoice Number : ${inv.invoice_number}`,
                `Invoice Date   : ${formattedDate}`,
                `Booking ID     : #${inv.booking_id}`,
                "----------------------------------------",
                `Customer Name  : ${inv.customer_name}`,
                `Email          : ${inv.customer_email}`,
                `Phone          : ${inv.customer_phone || "-"}`,
                "----------------------------------------",
                `Vehicle Number : ${inv.vehicle_number}`,
                `Vehicle Model  : ${inv.brand} ${inv.model}`,
                `Service        : ${inv.service_name}`,
                "----------------------------------------",
                `Payment Method : ${inv.payment_method || "-"}`,
                `Payment Status : ${inv.payment_status || "paid"}`,
                `Transaction ID : ${inv.transaction_id || "-"}`,
                `Total Amount   : Rs. ${Number(inv.total_amount || 0).toFixed(2)}`,
                "========================================",
                "Thank you for choosing AutoCare Garage!",
                "Note: Academic demo invoice (no real gateway)."
            ].join("\n");

            const blob = new Blob([invoiceText], { type: "text/plain;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${inv.invoice_number}.txt`;
            link.style.display = "none";
            document.body.appendChild(link);
            link.click();
            setTimeout(() => {
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            }, 1000);
        });
    } catch (error) {
        host.innerHTML = `
            <div class="modal-backdrop" id="invoiceModalBackdrop">
                <div class="modal-card" role="dialog" aria-modal="true">
                    <div class="modal-header">
                        <h3>Invoice Error</h3>
                        <button type="button" class="modal-close-btn" onclick="closeCustomerModal()">&times;</button>
                    </div>
                    <div class="message-box show error">${escapeHtml(error.message)}</div>
                    <button type="button" class="btn-secondary" onclick="closeCustomerModal()">Close</button>
                </div>
            </div>
        `;
    }
}

function renderBookServiceNotice() {
    return renderBookServiceSection();
}

async function renderBookServiceSection(preselectedServiceId = null) {
    pageTitle.textContent = "Book a Service";
    setContent(`<div class="panel-card"><div class="empty-state">Loading your vehicles and available services...</div></div>`);

    try {
        const [vehiclesRes, servicesRes] = await Promise.all([
            apiFetch("/api/vehicles"),
            apiFetch("/api/services")
        ]);

        const vehicles = vehiclesRes.vehicles || [];
        const services = servicesRes.services || [];

        if (vehicles.length === 0) {
            setContent(`
                <div class="panel-card">
                    <div class="panel-header">
                        <h3>Book a Service</h3>
                    </div>
                    <div class="info-note" style="margin-bottom: 16px;">
                        You need at least one registered vehicle before creating a service booking.
                    </div>
                    <button type="button" class="btn-small-primary" onclick="loadSection('vehicles')">+ Add a Vehicle First</button>
                </div>
            `);
            return;
        }

        if (services.length === 0) {
            setContent(`
                <div class="panel-card">
                    <div class="panel-header">
                        <h3>Book a Service</h3>
                    </div>
                    <div class="empty-state">No services are available right now.</div>
                </div>
            `);
            return;
        }

        const today = new Date().toISOString().split("T")[0];

        const vehicleOptions = vehicles.map((v) => `
            <option value="${v.id}">${escapeHtml(v.vehicle_number)} — ${escapeHtml(v.brand)} ${escapeHtml(v.model)}</option>
        `).join("");

        const serviceOptions = services.map((s) => `
            <option value="${s.id}" ${preselectedServiceId && Number(preselectedServiceId) === s.id ? "selected" : ""}>
                ${escapeHtml(s.service_name)} — ${formatCurrency(s.price)} (${s.estimated_duration || "-"} mins)
            </option>
        `).join("");

        setContent(`
            <div id="bookingConfirmation"></div>
            <div class="booking-layout">
                <div class="panel-card" style="margin-bottom: 0;">
                    <div class="panel-header">
                        <h3>Schedule a Garage Service</h3>
                    </div>

                    <div id="bookingMessage" class="message-box" role="alert"></div>

                    <form id="bookServiceForm" novalidate>
                        <div class="form-group">
                            <label for="bookVehicle">Select Vehicle *</label>
                            <select id="bookVehicle" class="form-input" required>
                                <option value="">Choose your vehicle</option>
                                ${vehicleOptions}
                            </select>
                        </div>

                        <div class="form-group">
                            <label for="bookService">Select Service *</label>
                            <select id="bookService" class="form-input" required>
                                <option value="">Choose a service</option>
                                ${serviceOptions}
                            </select>
                        </div>

                        <div class="form-grid" style="margin-bottom: 16px;">
                            <div class="form-group" style="margin-bottom: 0;">
                                <label for="bookDate">Booking Date *</label>
                                <input type="date" id="bookDate" class="form-input" min="${today}" required>
                            </div>
                            <div class="form-group" style="margin-bottom: 0;">
                                <label for="bookTime">Booking Time *</label>
                                <select id="bookTime" class="form-input" required>
                                    <option value="">Select time slot</option>
                                    <option value="09:00 AM">09:00 AM</option>
                                    <option value="10:00 AM">10:00 AM</option>
                                    <option value="11:00 AM">11:00 AM</option>
                                    <option value="12:00 PM">12:00 PM</option>
                                    <option value="02:00 PM">02:00 PM</option>
                                    <option value="03:00 PM">03:00 PM</option>
                                    <option value="04:00 PM">04:00 PM</option>
                                    <option value="05:00 PM">05:00 PM</option>
                                </select>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="bookDescription">Problem Description (optional)</label>
                            <textarea
                                id="bookDescription"
                                class="form-input"
                                rows="3"
                                placeholder="Describe any issues, noises, or special requests..."
                                style="resize: vertical;"
                            ></textarea>
                        </div>

                        <button type="submit" id="submitBookingBtn" class="btn-primary">
                            <span class="spinner" aria-hidden="true"></span>
                            <span id="submitBookingText">Confirm Booking</span>
                        </button>
                    </form>
                </div>

                <aside class="summary-card">
                    <h4>Booking Summary</h4>
                    <div class="summary-row">
                        <span>Vehicle</span>
                        <strong id="sumVehicle">Not selected</strong>
                    </div>
                    <div class="summary-row">
                        <span>Service</span>
                        <strong id="sumService">Not selected</strong>
                    </div>
                    <div class="summary-row">
                        <span>Est. Duration</span>
                        <strong id="sumDuration">—</strong>
                    </div>
                    <div class="summary-row">
                        <span>Schedule</span>
                        <strong id="sumSchedule">Not set</strong>
                    </div>
                    <div class="summary-total">
                        <span>Service Price</span>
                        <strong id="sumPrice">₹0</strong>
                    </div>
                    <p style="color: #8fa3bf; font-size: 0.8rem; margin-top: 14px;">
                        Payment is simulated separately and is not charged automatically upon booking.
                    </p>
                </aside>
            </div>
        `);

        const form = document.getElementById("bookServiceForm");
        const msgBox = document.getElementById("bookingMessage");
        const confirmBox = document.getElementById("bookingConfirmation");
        const vehicleSelect = document.getElementById("bookVehicle");
        const serviceSelect = document.getElementById("bookService");
        const dateInput = document.getElementById("bookDate");
        const timeSelect = document.getElementById("bookTime");
        const descInput = document.getElementById("bookDescription");
        const submitBtn = document.getElementById("submitBookingBtn");
        const submitText = document.getElementById("submitBookingText");

        function updateSummary() {
            const v = vehicles.find((item) => item.id === Number(vehicleSelect.value));
            const s = services.find((item) => item.id === Number(serviceSelect.value));

            document.getElementById("sumVehicle").textContent = v
                ? `${v.vehicle_number} (${v.model})`
                : "Not selected";
            document.getElementById("sumService").textContent = s
                ? s.service_name
                : "Not selected";
            document.getElementById("sumDuration").textContent = s && s.estimated_duration
                ? `${s.estimated_duration} mins`
                : "—";
            document.getElementById("sumPrice").textContent = s
                ? formatCurrency(s.price)
                : "₹0";

            const dateVal = dateInput.value;
            const timeVal = timeSelect.value;
            document.getElementById("sumSchedule").textContent = dateVal && timeVal
                ? `${dateVal}, ${timeVal}`
                : (dateVal || timeVal || "Not set");
        }

        vehicleSelect.addEventListener("change", updateSummary);
        serviceSelect.addEventListener("change", updateSummary);
        dateInput.addEventListener("change", updateSummary);
        timeSelect.addEventListener("change", updateSummary);
        updateSummary();

        let isSubmitting = false;

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (isSubmitting) return;

            msgBox.className = "message-box";
            msgBox.textContent = "";

            const vehicle_id = Number(vehicleSelect.value);
            const service_id = Number(serviceSelect.value);
            const booking_date = dateInput.value.trim();
            const booking_time = timeSelect.value.trim();
            const problem_description = descInput.value.trim();

            if (!vehicle_id || !service_id || !booking_date || !booking_time) {
                msgBox.textContent = "Please select a vehicle, service, booking date, and time slot.";
                msgBox.className = "message-box show error";
                return;
            }

            isSubmitting = true;
            submitBtn.disabled = true;
            submitBtn.classList.add("loading");
            submitText.textContent = "Submitting booking...";

            try {
                const payload = {
                    vehicle_id,
                    service_id,
                    booking_date,
                    booking_time,
                    problem_description: problem_description || null
                };

                const data = await apiFetch("/api/bookings", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });

                const booking = data.booking || {};

                confirmBox.innerHTML = `
                    <div class="confirmation-card">
                        <h4>Booking Confirmed${booking.id ? ` — #${escapeHtml(booking.id)}` : ""}</h4>
                        <p>
                            Your service booking for <strong>${escapeHtml(booking.vehicle_number || "")}</strong>
                            (<strong>${escapeHtml(booking.service_name || "")}</strong>) on
                            <strong>${escapeHtml(booking.booking_date || booking_date)} at ${escapeHtml(booking.booking_time || booking_time)}</strong>
                            is now ${statusBadge(booking.status || "pending")}.
                        </p>
                        <div class="form-actions" style="margin-top: 0;">
                            <button type="button" class="btn-small-primary" onclick="loadSection('bookings')">View My Bookings</button>
                            <button type="button" class="btn-secondary" onclick="loadSection('overview')">Back to Dashboard</button>
                        </div>
                    </div>
                `;

                form.reset();
                updateSummary();
                confirmBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
            } catch (error) {
                msgBox.textContent = error.message;
                msgBox.className = "message-box show error";
            } finally {
                isSubmitting = false;
                submitBtn.disabled = false;
                submitBtn.classList.remove("loading");
                submitText.textContent = "Confirm Booking";
            }
        });
    } catch (error) {
        setContent(`<div class="panel-card"><div class="message-box show error">${escapeHtml(error.message)}</div></div>`);
    }
}

async function renderCustomerPayments() {
    pageTitle.textContent = "Payment History";
    setContent(`<div class="panel-card"><div class="empty-state">Loading payment history...</div></div>`);

    try {
        const data = await apiFetch("/api/payments");
        const payments = data.payments || [];

        const rows = payments.map((p) => `
            <tr>
                <td><strong style="color: #f8fafc;">#${p.id}</strong></td>
                <td>#${p.booking_id}</td>
                <td>${escapeHtml(p.service_name)}</td>
                <td>${escapeHtml(p.payment_method)}</td>
                <td><strong style="color: #38bdf8;">${formatCurrency(p.amount)}</strong></td>
                <td>${statusBadge(p.payment_status)}</td>
                <td>${escapeHtml(p.transaction_id || "-")}</td>
                <td>
                    <button type="button" class="btn-table" onclick="openInvoiceModal(${p.booking_id})">View Invoice</button>
                </td>
            </tr>
        `).join("");

        setContent(`
            <div class="panel-card">
                <div class="panel-header">
                    <h3>Payment History (${payments.length})</h3>
                    <button type="button" class="btn-secondary" onclick="renderCustomerPayments()">Refresh</button>
                </div>
                ${payments.length ? `
                    <div class="table-wrap">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th><th>Booking</th><th>Service</th><th>Method</th><th>Amount</th><th>Status</th><th>Transaction ID</th><th>Invoice</th>
                                </tr>
                            </thead>
                            <tbody>${rows}</tbody>
                        </table>
                    </div>
                ` : `<div class="empty-state">No payments recorded yet. Completed bookings can be paid from <strong>My Bookings</strong>.</div>`}
            </div>
            <div id="customerModalHost"></div>
        `);
    } catch (error) {
        setContent(`<div class="panel-card"><div class="message-box show error">${escapeHtml(error.message)}</div></div>`);
    }
}

async function renderAdminFeedback() {
    pageTitle.textContent = "Customer Feedback";
    setContent(`<div class="panel-card"><div class="empty-state">Loading customer feedback...</div></div>`);

    try {
        const data = await apiFetch("/api/feedback");
        const feedbacks = data.feedbacks || [];

        const avgRating = feedbacks.length
            ? (feedbacks.reduce((sum, f) => sum + (Number(f.rating) || 0), 0) / feedbacks.length).toFixed(1)
            : "0.0";

        const cards = feedbacks.map((f) => {
            const ratingNum = Math.max(0, Math.min(5, Number(f.rating) || 0));
            const stars = "★".repeat(ratingNum) + "☆".repeat(5 - ratingNum);
            const dateStr = f.created_at
                ? new Date(f.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
                : "-";

            return `
                <div class="mini-card">
                    <div class="mini-card-top">
                        <div class="mini-card-icon">${ICONS.feedback}</div>
                        <span class="feedback-stars" aria-label="${ratingNum} out of 5 stars">${stars}</span>
                    </div>
                    <h4>${escapeHtml(f.customer_name)}</h4>
                    <p>${escapeHtml(f.comment)}</p>
                    <div class="feedback-date">Rating: ${ratingNum}/5 &bull; ${escapeHtml(dateStr)}</div>
                </div>
            `;
        }).join("");

        setContent(`
            <div class="stats-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr));">
                <div class="stat-card">
                    <div class="stat-icon">${ICONS.feedback}</div>
                    <div>
                        <div class="stat-label">Total Feedback</div>
                        <div class="stat-value" data-count-target="${feedbacks.length}">0</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="color: #fbbf24; border-color: rgba(251, 191, 36, 0.35); background: rgba(251, 191, 36, 0.12);">★</div>
                    <div>
                        <div class="stat-label">Average Rating</div>
                        <div class="stat-value">${avgRating} / 5</div>
                    </div>
                </div>
            </div>

            <div class="panel-card">
                <div class="panel-header">
                    <h3>All Customer Feedback (${feedbacks.length})</h3>
                    <button type="button" class="btn-secondary" onclick="renderAdminFeedback()">Refresh</button>
                </div>
                ${feedbacks.length
                    ? `<div class="cards-grid">${cards}</div>`
                    : `<div class="empty-state">No customer feedback has been submitted yet.</div>`}
            </div>
        `);
        animateCounters();
    } catch (error) {
        setContent(`
            <div class="panel-card">
                <div class="panel-header">
                    <h3>All Customer Feedback</h3>
                    <button type="button" class="btn-secondary" onclick="renderAdminFeedback()">Retry</button>
                </div>
                <div class="message-box show error">${escapeHtml(error.message)}</div>
            </div>
        `);
    }
}

async function renderCustomerFeedback(statusMessage = "", statusType = "") {
    pageTitle.textContent = "Feedback";
    setContent(`<div class="panel-card"><div class="empty-state">Loading feedback...</div></div>`);

    let feedbacks = [];
    let loadError = "";

    try {
        const data = await apiFetch("/api/feedback");
        feedbacks = data.feedbacks || [];
    } catch (error) {
        loadError = error.message;
    }

    const cards = feedbacks.map((f) => {
        const ratingNum = Math.max(0, Math.min(5, Number(f.rating) || 0));
        const stars = "★".repeat(ratingNum) + "☆".repeat(5 - ratingNum);
        const dateStr = f.created_at
            ? new Date(f.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
            : "";

        return `
            <div class="mini-card">
                <div class="mini-card-top">
                    <div class="mini-card-icon">${ICONS.feedback}</div>
                    <span class="feedback-stars" aria-label="${ratingNum} out of 5 stars">${stars}</span>
                </div>
                <h4>${escapeHtml(f.customer_name)}</h4>
                <p>${escapeHtml(f.comment)}</p>
                <div class="feedback-date">Rating: ${ratingNum}/5${dateStr ? ` &bull; ${escapeHtml(dateStr)}` : ""}</div>
            </div>
        `;
    }).join("");

    setContent(`
        <div class="panel-card">
            <div class="panel-header">
                <h3>Share Your Feedback</h3>
                <span class="meta-pill">Posting as: ${escapeHtml(currentUser.name)}</span>
            </div>

            <div id="feedbackMessage" class="message-box ${statusMessage ? `show ${statusType}` : ""}" role="alert">${escapeHtml(statusMessage)}</div>

            <form id="feedbackForm" novalidate>
                <div class="form-group">
                    <label>Your Rating *</label>
                    <div class="star-rating-row" id="starRatingRow">
                        <button type="button" class="star-btn active" data-rating="1" aria-label="1 star">★</button>
                        <button type="button" class="star-btn active" data-rating="2" aria-label="2 stars">★</button>
                        <button type="button" class="star-btn active" data-rating="3" aria-label="3 stars">★</button>
                        <button type="button" class="star-btn active" data-rating="4" aria-label="4 stars">★</button>
                        <button type="button" class="star-btn active" data-rating="5" aria-label="5 stars">★</button>
                        <span id="starRatingLabel" class="star-rating-label">5 / 5 — Excellent</span>
                    </div>
                </div>

                <div class="form-group">
                    <label for="feedbackComment">Your Comment *</label>
                    <textarea
                        id="feedbackComment"
                        class="form-input"
                        rows="3"
                        placeholder="Tell us about your garage service experience..."
                        style="resize: vertical;"
                        required
                    ></textarea>
                </div>

                <button type="submit" id="submitFeedbackBtn" class="btn-small-primary">
                    Submit Feedback
                </button>
            </form>
        </div>

        <div class="panel-card">
            <div class="panel-header">
                <h3>Customer Feedback (${feedbacks.length})</h3>
                <button type="button" class="btn-secondary" onclick="renderCustomerFeedback()">Refresh</button>
            </div>
            ${loadError
                ? `<div class="message-box show error">${escapeHtml(loadError)}</div>`
                : (feedbacks.length
                    ? `<div class="cards-grid">${cards}</div>`
                    : `<div class="empty-state">No feedback submitted yet. Be the first to share your experience above!</div>`)}
        </div>
    `);

    const RATING_TEXT = {
        1: "1 / 5 — Poor",
        2: "2 / 5 — Fair",
        3: "3 / 5 — Good",
        4: "4 / 5 — Very Good",
        5: "5 / 5 — Excellent"
    };

    let selectedRating = 5;
    const starBtns = document.querySelectorAll("#starRatingRow .star-btn");
    const ratingLabel = document.getElementById("starRatingLabel");

    function updateStars(value) {
        starBtns.forEach((btn) => {
            btn.classList.toggle("active", Number(btn.dataset.rating) <= value);
        });
        ratingLabel.textContent = RATING_TEXT[value] || `${value} / 5`;
    }

    starBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            selectedRating = Number(btn.dataset.rating);
            updateStars(selectedRating);
        });
        btn.addEventListener("mouseenter", () => {
            updateStars(Number(btn.dataset.rating));
        });
        btn.addEventListener("mouseleave", () => {
            updateStars(selectedRating);
        });
    });

    document.getElementById("feedbackForm").addEventListener("submit", async (event) => {
        event.preventDefault();

        const msgBox = document.getElementById("feedbackMessage");
        const submitBtn = document.getElementById("submitFeedbackBtn");
        const comment = document.getElementById("feedbackComment").value.trim();

        if (!selectedRating || selectedRating < 1 || selectedRating > 5) {
            msgBox.textContent = "Please select a rating between 1 and 5 stars.";
            msgBox.className = "message-box show error";
            return;
        }

        if (!comment) {
            msgBox.textContent = "Please write a short comment before submitting.";
            msgBox.className = "message-box show error";
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";

        try {
            const res = await apiFetch("/api/feedback", {
                method: "POST",
                body: JSON.stringify({
                    rating: selectedRating,
                    comment
                })
            });

            await renderCustomerFeedback(res.message || "Thank you! Your feedback has been submitted.", "success");
        } catch (error) {
            msgBox.textContent = error.message;
            msgBox.className = "message-box show error";
            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Feedback";
        }
    });
}

function loadSection(sectionId) {
    sessionStorage.setItem("activeDashboardSection", sectionId);
    renderSidebar(sectionId);

    if (currentUser.role === "admin") {
        if (sectionId === "overview") return renderAdminOverview();
        if (sectionId === "services") return renderServicesSection(true);
        if (sectionId === "mechanics") return renderAdminMechanics();
        if (sectionId === "bays") return renderAdminBays();
        if (sectionId === "bookings") return renderAdminBookings();
        if (sectionId === "reports") return renderAdminReports();
        if (sectionId === "feedback") return renderAdminFeedback();
        if (sectionId === "settings") return renderAdminAccountSettings();
        return renderAdminOverview();
    }

    if (sectionId === "overview") return renderCustomerOverview();
    if (sectionId === "vehicles") return renderCustomerVehicles();
    if (sectionId === "services") return renderServicesSection(false);
    if (sectionId === "book") return renderBookServiceNotice();
    if (sectionId === "bookings") return renderCustomerBookings();
    if (sectionId === "payments") return renderCustomerPayments();
    if (sectionId === "feedback") return renderCustomerFeedback();
    return renderCustomerOverview();
}

// =========================================================
// INITIALIZE VIEW (Landing Page vs Role-Based Dashboard)
// =========================================================

if (isLoggedIn) {
    landingView.style.display = "none";
    dashboardView.style.display = "flex";
    setupHeader();
    const savedSection = sessionStorage.getItem("activeDashboardSection") || "overview";
    loadSection(savedSection);
} else {
    dashboardView.style.display = "none";
    landingView.style.display = "block";
    loadLandingServices();
}
