// ============================================================
// ReachLife Admin Dashboard - SPA Navigation
// ============================================================

const contentArea = document.getElementById('content-area');
let currentSection = 'users';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
});

// ========== Navigation ==========
function navigateTo(section, event) {
    if (event) event.preventDefault();
    currentSection = section;

    // Update active nav
    document.querySelectorAll('.nav-item[data-section]').forEach(item => {
        item.classList.toggle('active', item.dataset.section === section);
    });

    // Close sidebar on mobile
    document.getElementById('sidebar').classList.remove('open');

    // Load section
    switch (section) {
        case 'users': loadUsers(); break;
        case 'packages': loadPackages(); break;
        case 'payments': loadPayments(); break;
    }
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

function showLoader() {
    contentArea.innerHTML = `
        <div class="loading-spinner">
            <div class="spinner"></div>
            <p>Loading...</p>
        </div>`;
}

// ========== USERS Section ==========
async function loadUsers() {
    showLoader();
    try {
        const res = await fetch('/api/users/');
        const data = await res.json();
        if (data.success) {
            renderUsers(data.users);
        }
    } catch (err) {
        contentArea.innerHTML = '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><h3>Failed to load users</h3></div>';
    }
}

function renderUsers(users) {
    let rows = '';
    users.forEach(u => {
        const badgeClass = u.status === 'active' ? 'badge-active' : 'badge-inactive';
        rows += `
            <tr>
                <td><strong>${escapeHtml(u.name)}</strong></td>
                <td>${escapeHtml(u.email)}</td>
                <td>${escapeHtml(u.phone)}</td>
                <td>${escapeHtml(u.city)}</td>
                <td>${formatDate(u.joined)}</td>
                <td><span class="badge ${badgeClass}">${u.status}</span></td>
                <td>
                    <button class="btn-icon" onclick="viewUserPackages(${u.id})" title="View Packages">
                        <i class="fas fa-suitcase-rolling"></i>
                    </button>
                </td>
            </tr>`;
    });

    contentArea.innerHTML = `
        <div class="content-fade-in">
            <div class="section-header">
                <div class="section-title">
                    <i class="fas fa-users"></i>
                    <div>
                        <h2>Users</h2>
                        <p>${users.length} registered users</p>
                    </div>
                </div>
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" placeholder="Search users..." oninput="searchUsers(this.value)" id="user-search">
                </div>
            </div>
            <div class="data-table-wrapper">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>City</th>
                            <th>Joined</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="users-tbody">
                        ${rows}
                    </tbody>
                </table>
            </div>
        </div>`;
}

let searchTimeout;
function searchUsers(query) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(async () => {
        try {
            const res = await fetch(`/api/users/?search=${encodeURIComponent(query)}`);
            const data = await res.json();
            if (data.success) {
                let rows = '';
                data.users.forEach(u => {
                    const badgeClass = u.status === 'active' ? 'badge-active' : 'badge-inactive';
                    rows += `
                        <tr>
                            <td><strong>${escapeHtml(u.name)}</strong></td>
                            <td>${escapeHtml(u.email)}</td>
                            <td>${escapeHtml(u.phone)}</td>
                            <td>${escapeHtml(u.city)}</td>
                            <td>${formatDate(u.joined)}</td>
                            <td><span class="badge ${badgeClass}">${u.status}</span></td>
                            <td>
                                <button class="btn-icon" onclick="viewUserPackages(${u.id})" title="View Packages">
                                    <i class="fas fa-suitcase-rolling"></i>
                                </button>
                            </td>
                        </tr>`;
                });
                const tbody = document.getElementById('users-tbody');
                if (tbody) tbody.innerHTML = rows || '<tr><td colspan="7"><div class="empty-state"><i class="fas fa-search"></i><h3>No users found</h3></div></td></tr>';
            }
        } catch (err) {}
    }, 300);
}

// ========== User Packages (hides user details, shows packages) ==========
async function viewUserPackages(userId) {
    showLoader();
    try {
        const [userRes, pkgRes] = await Promise.all([
            fetch(`/api/users/${userId}/`),
            fetch(`/api/users/${userId}/packages/`)
        ]);
        const userData = await userRes.json();
        const pkgData = await pkgRes.json();

        if (userData.success && pkgData.success) {
            renderUserPackages(userData.user, pkgData.packages);
        }
    } catch (err) {
        contentArea.innerHTML = '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><h3>Failed to load data</h3></div>';
    }
}

function renderUserPackages(user, packages) {
    let pkgCards = '';
    if (packages.length === 0) {
        pkgCards = `
            <div class="empty-state">
                <i class="fas fa-suitcase-rolling"></i>
                <h3>No packages found</h3>
                <p>This user hasn't booked any packages yet.</p>
            </div>`;
    } else {
        packages.forEach(pkg => {
            const badgeClass = pkg.status === 'confirmed' ? 'badge-confirmed' : pkg.status === 'pending' ? 'badge-pending' : 'badge-cancelled';
            const inclusions = pkg.inclusions.map(i => `<span class="inclusion-tag">${escapeHtml(i)}</span>`).join('');
            pkgCards += `
                <div class="card">
                    <div class="card-header">
                        <div>
                            <div class="card-title">${escapeHtml(pkg.name)}</div>
                            <div class="card-subtitle">${escapeHtml(pkg.destination)}</div>
                        </div>
                        <span class="badge ${badgeClass}">${pkg.status}</span>
                    </div>
                    <div class="card-body">
                        <div class="card-info-row"><i class="fas fa-calendar"></i> ${formatDate(pkg.start_date)} - ${formatDate(pkg.end_date)}</div>
                        <div class="card-info-row"><i class="fas fa-clock"></i> ${escapeHtml(pkg.duration)}</div>
                        <div class="inclusions">${inclusions}</div>
                    </div>
                    <div class="card-footer">
                        <div class="card-price">₹${pkg.price.toLocaleString('en-IN')} <span>per person</span></div>
                    </div>
                </div>`;
        });
    }

    contentArea.innerHTML = `
        <div class="content-fade-in">
            <button class="back-btn" onclick="loadUsers()">
                <i class="fas fa-arrow-left"></i> Back to Users
            </button>
            <div class="section-header">
                <div class="section-title">
                    <i class="fas fa-suitcase-rolling"></i>
                    <div>
                        <h2>Packages for ${escapeHtml(user.name)}</h2>
                        <p>${packages.length} package(s) found</p>
                    </div>
                </div>
            </div>
            <div class="cards-grid">
                ${pkgCards}
            </div>
        </div>`;
}

// ========== PACKAGES Section (All Packages) ==========
async function loadPackages() {
    showLoader();
    try {
        const res = await fetch('/api/packages/');
        const data = await res.json();
        if (data.success) {
            renderAllPackages(data.packages);
        }
    } catch (err) {
        contentArea.innerHTML = '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><h3>Failed to load packages</h3></div>';
    }
}

function renderAllPackages(packages) {
    let cards = '';
    packages.forEach(pkg => {
        const badgeClass = pkg.status === 'confirmed' ? 'badge-confirmed' : pkg.status === 'pending' ? 'badge-pending' : 'badge-cancelled';
        const inclusions = pkg.inclusions.map(i => `<span class="inclusion-tag">${escapeHtml(i)}</span>`).join('');
        cards += `
            <div class="card">
                <div class="card-header">
                    <div>
                        <div class="card-title">${escapeHtml(pkg.name)}</div>
                        <div class="card-subtitle">${escapeHtml(pkg.destination)}</div>
                    </div>
                    <span class="badge ${badgeClass}">${pkg.status}</span>
                </div>
                <div class="card-body">
                    <div class="card-info-row"><i class="fas fa-user"></i> ${escapeHtml(pkg.user_name)}</div>
                    <div class="card-info-row"><i class="fas fa-calendar"></i> ${formatDate(pkg.start_date)} - ${formatDate(pkg.end_date)}</div>
                    <div class="card-info-row"><i class="fas fa-clock"></i> ${escapeHtml(pkg.duration)}</div>
                    <div class="inclusions">${inclusions}</div>
                </div>
                <div class="card-footer">
                    <div class="card-price">₹${pkg.price.toLocaleString('en-IN')} <span>per person</span></div>
                </div>
            </div>`;
    });

    contentArea.innerHTML = `
        <div class="content-fade-in">
            <div class="section-header">
                <div class="section-title">
                    <i class="fas fa-suitcase-rolling"></i>
                    <div>
                        <h2>All Packages</h2>
                        <p>${packages.length} holiday packages</p>
                    </div>
                </div>
            </div>
            <div class="cards-grid">
                ${cards}
            </div>
        </div>`;
}

// ========== PAYMENTS Section ==========
let selectedPaymentMethod = null;

async function loadPayments() {
    showLoader();
    try {
        const res = await fetch('/api/payments/options/');
        const data = await res.json();
        if (data.success) {
            renderPayments(data.options);
        }
    } catch (err) {
        contentArea.innerHTML = '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><h3>Failed to load payment options</h3></div>';
    }
}

function getPaymentIcon(iconType) {
    const icons = {
        upi: 'fas fa-mobile-alt',
        card: 'fas fa-credit-card',
        bank: 'fas fa-university',
        wallet: 'fas fa-wallet',
        emi: 'fas fa-calendar-check',
    };
    return icons[iconType] || 'fas fa-money-bill';
}

function renderPayments(options) {
    let optionCards = '';
    options.forEach(opt => {
        optionCards += `
            <div class="payment-option" id="pay-opt-${opt.id}" onclick="selectPayment('${opt.id}')">
                <div class="payment-icon ${opt.icon}">
                    <i class="${getPaymentIcon(opt.icon)}"></i>
                </div>
                <h3>${escapeHtml(opt.name)}</h3>
                <p>${escapeHtml(opt.description)}</p>
            </div>`;
    });

    contentArea.innerHTML = `
        <div class="content-fade-in">
            <div class="section-header">
                <div class="section-title">
                    <i class="fas fa-credit-card"></i>
                    <div>
                        <h2>Payment</h2>
                        <p>Choose a payment method to proceed</p>
                    </div>
                </div>
            </div>
            <div class="payment-options-grid">
                ${optionCards}
            </div>
            <div id="payment-form-container"></div>
        </div>`;

    selectedPaymentMethod = null;
}

function selectPayment(methodId) {
    selectedPaymentMethod = methodId;

    // Update selected state
    document.querySelectorAll('.payment-option').forEach(el => el.classList.remove('selected'));
    document.getElementById(`pay-opt-${methodId}`).classList.add('selected');

    // Render form
    const formContainer = document.getElementById('payment-form-container');
    let formHtml = '';

    switch (methodId) {
        case 'upi':
            formHtml = `
                <div class="form-group">
                    <label>UPI ID</label>
                    <input type="text" id="pay-upi-id" placeholder="yourname@upi">
                </div>`;
            break;
        case 'card':
            formHtml = `
                <div class="form-group">
                    <label>Name on Card</label>
                    <input type="text" id="pay-card-name" placeholder="John Doe">
                </div>
                <div class="form-group">
                    <label>Card Number</label>
                    <input type="text" id="pay-card-number" placeholder="1234 5678 9012 3456" maxlength="19" oninput="formatCardNumber(this)">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Expiry Date</label>
                        <input type="text" id="pay-card-expiry" placeholder="MM/YY" maxlength="5" oninput="formatExpiry(this)">
                    </div>
                    <div class="form-group">
                        <label>CVV</label>
                        <input type="password" id="pay-card-cvv" placeholder="•••" maxlength="4">
                    </div>
                </div>`;
            break;
        case 'netbanking':
            formHtml = `
                <div class="form-group">
                    <label>Select Bank</label>
                    <select id="pay-bank">
                        <option value="">Choose your bank</option>
                        <option>State Bank of India</option>
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>Axis Bank</option>
                        <option>Punjab National Bank</option>
                        <option>Bank of Baroda</option>
                        <option>Kotak Mahindra Bank</option>
                    </select>
                </div>`;
            break;
        case 'wallet':
            formHtml = `
                <div class="form-group">
                    <label>Wallet Provider</label>
                    <select id="pay-wallet">
                        <option value="">Select wallet</option>
                        <option>Paytm</option>
                        <option>Amazon Pay</option>
                        <option>Mobikwik</option>
                        <option>Freecharge</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Mobile Number</label>
                    <input type="tel" id="pay-mobile" placeholder="+91 98765 43210" maxlength="15">
                </div>`;
            break;
        case 'emi':
            formHtml = `
                <div class="form-group">
                    <label>Card Number</label>
                    <input type="text" id="pay-emi-card" placeholder="1234 5678 9012 3456" maxlength="19" oninput="formatCardNumber(this)">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Expiry Date</label>
                        <input type="text" id="pay-emi-expiry" placeholder="MM/YY" maxlength="5" oninput="formatExpiry(this)">
                    </div>
                    <div class="form-group">
                        <label>CVV</label>
                        <input type="password" id="pay-emi-cvv" placeholder="•••" maxlength="4">
                    </div>
                </div>
                <div class="form-group">
                    <label>EMI Tenure</label>
                    <select id="pay-emi-tenure">
                        <option value="">Select tenure</option>
                        <option>3 Months (No Cost EMI)</option>
                        <option>6 Months (No Cost EMI)</option>
                        <option>9 Months</option>
                        <option>12 Months</option>
                    </select>
                </div>`;
            break;
    }

    formContainer.innerHTML = `
        <div class="payment-form-area content-fade-in">
            <h3><i class="fas fa-lock" style="color: #059669; margin-right: 8px; font-size: 14px;"></i>Secure Payment</h3>
            ${formHtml}
            <button class="btn-pay" onclick="processPayment()">
                <i class="fas fa-shield-alt"></i> Pay Securely
            </button>
        </div>`;
}

async function processPayment() {
    if (!selectedPaymentMethod) return;

    const btn = document.querySelector('.btn-pay');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

    try {
        const res = await fetch('/api/payments/process/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ method: selectedPaymentMethod, amount: 25000 })
        });
        const data = await res.json();

        if (data.success) {
            showSuccessModal(data.transaction_id, data.message);
        }
    } catch (err) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-shield-alt"></i> Pay Securely';
    }
}

function showSuccessModal(txnId, message) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal">
            <div class="modal-icon"><i class="fas fa-check"></i></div>
            <h3>Payment Successful!</h3>
            <p>${escapeHtml(message)}</p>
            <div class="txn-id">${escapeHtml(txnId)}</div>
            <button class="btn btn-primary" onclick="closeModal(this)" style="width: 100%;">Done</button>
        </div>`;
    document.body.appendChild(modal);
}

function closeModal(btn) {
    btn.closest('.modal-overlay').remove();
    loadPayments();
}

// ========== Helpers ==========
function formatCardNumber(input) {
    let value = input.value.replace(/\D/g, '');
    value = value.replace(/(.{4})/g, '$1 ').trim();
    input.value = value;
}

function formatExpiry(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2);
    }
    input.value = value;
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
