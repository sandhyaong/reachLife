// ============================================================
// ReachLife Admin Dashboard - SPA Navigation
// Uses jQuery Ajax for all API calls with full response handling
// Callbacks: success, error (401/403/404/500/network), complete
// ============================================================

var contentArea = $('#content-area');
var currentSection = 'users';
var USERS_PER_PAGE = 3;
var PACKAGES_PER_PAGE = 4;

// State
var allUsers = [];
var userPage = 1;
var allPackages = [];
var pkgPage = 1;
var userPkgData = [];
var userPkgPage = 1;
var userPkgUser = null;
var selectedPaymentMethod = null;

// ========== Initialize ==========
$(document).ready(function () {
    setCurrentDate();
    loadUsers();
});

function setCurrentDate() {
    $('#current-date').text(
        new Date().toLocaleDateString('en-IN', {
            weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
        })
    );
}

// ========== Common Ajax Helper ==========
// Wraps $.ajax with standard error handling for all status codes
function apiCall(options) {
    var defaults = {
        dataType: 'json',
        beforeSend: function () {
            if (options.showLoader !== false) showLoader();
        },
        error: function (xhr, status, error) {
            var msg = 'Something went wrong';

            if (xhr.status === 0) {
                msg = 'Network error. Please check your connection.';
            } else if (xhr.status === 401) {
                msg = 'Session expired. Please login again.';
                setTimeout(function () { window.location.href = '/login/'; }, 1500);
            } else if (xhr.status === 403) {
                msg = 'Access denied. You don\'t have permission.';
            } else if (xhr.status === 404) {
                msg = 'Data not found.';
            } else if (xhr.status === 500) {
                msg = 'Server error. Please try again later.';
            } else if (status === 'timeout') {
                msg = 'Request timed out. Please try again.';
            } else if (status === 'parsererror') {
                msg = 'Invalid response from server.';
            }

            // Show error in the content area
            showError(msg);

            // Call custom error handler if provided
            if (options.onError) options.onError(xhr, status, error, msg);
        },
        timeout: 15000  // 15 second timeout
    };

    return $.ajax($.extend({}, defaults, options));
}

// ========== Navigation ==========
function navigateTo(section, event) {
    if (event) event.preventDefault();
    currentSection = section;

    $('.nav-item[data-section]').each(function () {
        $(this).toggleClass('active', $(this).data('section') === section);
    });

    var names = { users: 'Users', packages: 'Packages', payments: 'Payments' };
    $('#breadcrumb-current').text(names[section] || section);

    closeSidebar();

    switch (section) {
        case 'users': loadUsers(); break;
        case 'packages': loadPackages(); break;
        case 'payments': loadPayments(); break;
    }
}

function toggleSidebar() {
    $('#sidebar').toggleClass('open');
    $('#sidebar-overlay').toggleClass('show');
}

function closeSidebar() {
    $('#sidebar').removeClass('open');
    $('#sidebar-overlay').removeClass('show');
}

function showLoader() {
    contentArea.html(
        '<div class="loading-spinner">' +
        '    <div class="spinner"></div>' +
        '    <p>Loading...</p>' +
        '</div>'
    );
}

// ========== Pagination Helper ==========
function renderPagination(totalItems, perPage, currentPage, onPageClick) {
    var totalPages = Math.ceil(totalItems / perPage);
    if (totalPages <= 1) return '';

    var start = (currentPage - 1) * perPage + 1;
    var end = Math.min(currentPage * perPage, totalItems);
    var buttons = '';

    buttons += '<button class="pagination-btn" onclick="' + onPageClick + '(' + (currentPage - 1) + ')" ' + (currentPage === 1 ? 'disabled' : '') + '><i class="fas fa-chevron-left"></i></button>';

    for (var i = 1; i <= totalPages; i++) {
        if (totalPages > 7) {
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                buttons += '<button class="pagination-btn ' + (i === currentPage ? 'active' : '') + '" onclick="' + onPageClick + '(' + i + ')">' + i + '</button>';
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                buttons += '<span class="pagination-btn" style="border:none;cursor:default;">...</span>';
            }
        } else {
            buttons += '<button class="pagination-btn ' + (i === currentPage ? 'active' : '') + '" onclick="' + onPageClick + '(' + i + ')">' + i + '</button>';
        }
    }

    buttons += '<button class="pagination-btn" onclick="' + onPageClick + '(' + (currentPage + 1) + ')" ' + (currentPage === totalPages ? 'disabled' : '') + '><i class="fas fa-chevron-right"></i></button>';
    buttons += '<span class="pagination-info">' + start + '-' + end + ' of ' + totalItems + '</span>';

    return '<div class="pagination">' + buttons + '</div>';
}

// ========== USERS Section ==========
function loadUsers() {
    apiCall({
        url: '/api/users/',
        type: 'GET',

        success: function (response) {
            if (response.success) {
                allUsers = response.users;
                userPage = 1;
                renderUsers(allUsers, userPage);
                updateNavBadge('users', response.users.length);
            } else {
                showError(response.message || 'Failed to load users');
            }
        },

        error: function (xhr, status, error, msg) {
            // Default error already shown by apiCall
            console.error('Load users failed:', status, error);
        }
    });
}

function renderUserCards(users) {
    var cards = '';
    $.each(users, function (idx, u) {
        var badgeClass = u.status === 'active' ? 'badge-active' : 'badge-inactive';
        var avatarClass = 'avatar-' + ((u.id % 5) + 1);
        var initials = u.name.split(' ').map(function (n) { return n[0]; }).join('').toUpperCase();
        cards +=
            '<div class="user-card">' +
            '    <div class="user-card-left">' +
            '        <div class="user-mini-avatar ' + avatarClass + '">' + initials + '</div>' +
            '        <div class="user-card-info">' +
            '            <span class="user-card-name">' + escapeHtml(u.name) + '</span>' +
            '            <span class="user-card-email">' + escapeHtml(u.email) + '</span>' +
            '        </div>' +
            '    </div>' +
            '    <div class="user-card-details">' +
            '        <div class="user-card-detail"><i class="fas fa-phone"></i><span>' + escapeHtml(u.phone) + '</span></div>' +
            '        <div class="user-card-detail"><i class="fas fa-map-marker-alt"></i><span>' + escapeHtml(u.city) + '</span></div>' +
            '        <div class="user-card-detail"><i class="fas fa-calendar-alt"></i><span>' + formatDate(u.joined) + '</span></div>' +
            '    </div>' +
            '    <div class="user-card-right">' +
            '        <span class="badge ' + badgeClass + '">' + u.status + '</span>' +
            '        <button class="btn-view-pkg" onclick="viewUserPackages(' + u.id + ')">' +
            '            <i class="fas fa-suitcase-rolling"></i> View Packages' +
            '        </button>' +
            '    </div>' +
            '</div>';
    });
    return cards;
}

function goToUserPage(page) {
    userPage = page;
    var start = (page - 1) * USERS_PER_PAGE;
    var paged = allUsers.slice(start, start + USERS_PER_PAGE);
    $('#user-cards-list').html(renderUserCards(paged));
    $('#user-pagination').html(renderPagination(allUsers.length, USERS_PER_PAGE, page, 'goToUserPage'));
    $('html, body').animate({ scrollTop: $('#user-cards-list').offset().top - 80 }, 300);
}

function renderUsers(users, page) {
    var activeCount = users.filter(function (u) { return u.status === 'active'; }).length;
    var inactiveCount = users.filter(function (u) { return u.status === 'inactive'; }).length;

    var start = (page - 1) * USERS_PER_PAGE;
    var pagedUsers = users.slice(start, start + USERS_PER_PAGE);
    var userCards = renderUserCards(pagedUsers);
    var pagination = renderPagination(users.length, USERS_PER_PAGE, page, 'goToUserPage');

    contentArea.html(
        '<div class="content-fade-in">' +
        '    <div class="overview-row">' +
        '        <div class="welcome-banner">' +
        '            <h1>Welcome back, Admin</h1>' +
        '            <p>Overview of users & bookings</p>' +
        '        </div>' +
        '        <div class="stats-row">' +
        '            <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-users"></i></div><div class="stat-info"><h4>' + users.length + '</h4><p>Total Users</p></div></div>' +
        '            <div class="stat-card"><div class="stat-icon green"><i class="fas fa-user-check"></i></div><div class="stat-info"><h4>' + activeCount + '</h4><p>Active</p></div></div>' +
        '            <div class="stat-card"><div class="stat-icon orange"><i class="fas fa-user-clock"></i></div><div class="stat-info"><h4>' + inactiveCount + '</h4><p>Inactive</p></div></div>' +
        '        </div>' +
        '    </div>' +
        '    <div class="section-header">' +
        '        <div class="section-title">' +
        '            <div class="section-title-icon"><i class="fas fa-users"></i></div>' +
        '            <div><h2>User Directory</h2><p>' + users.length + ' registered users</p></div>' +
        '        </div>' +
        '        <div class="search-box">' +
        '            <i class="fas fa-search"></i>' +
        '            <input type="text" placeholder="Search by name or email..." id="user-search">' +
        '        </div>' +
        '    </div>' +
        '    <div class="user-cards-list" id="user-cards-list">' + userCards + '</div>' +
        '    <div id="user-pagination">' + pagination + '</div>' +
        '</div>'
    );

    // Bind search with debounce using jQuery
    var searchTimer;
    $(document).off('input', '#user-search').on('input', '#user-search', function () {
        var query = $(this).val();
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () { searchUsers(query); }, 300);
    });
}

function searchUsers(query) {
    apiCall({
        url: '/api/users/',
        type: 'GET',
        data: { search: query },
        showLoader: false,  // Don't replace content with loader during search

        success: function (response) {
            if (response.success) {
                allUsers = response.users;
                userPage = 1;
                var paged = response.users.slice(0, USERS_PER_PAGE);
                $('#user-cards-list').html(
                    response.users.length
                        ? renderUserCards(paged)
                        : '<div class="empty-state"><i class="fas fa-search"></i><h3>No users found</h3><p>Try a different search term</p></div>'
                );
                $('#user-pagination').html(renderPagination(response.users.length, USERS_PER_PAGE, 1, 'goToUserPage'));
            }
        },

        error: function () {
            // Silent fail for search — don't replace content
            console.error('Search failed');
        }
    });
}

// ========== User Packages ==========
function viewUserPackages(userId) {
    $('#breadcrumb-current').text('User Packages');

    // Parallel Ajax calls using $.when
    var userReq = $.ajax({ url: '/api/users/' + userId + '/', dataType: 'json', timeout: 15000 });
    var pkgReq = $.ajax({ url: '/api/users/' + userId + '/packages/', dataType: 'json', timeout: 15000 });

    showLoader();

    $.when(userReq, pkgReq).then(
        // BOTH succeed
        function (userResult, pkgResult) {
            var userData = userResult[0];
            var pkgData = pkgResult[0];

            if (userData.success && pkgData.success) {
                userPkgUser = userData.user;
                userPkgData = pkgData.packages;
                userPkgPage = 1;
                renderUserPackages(userData.user, pkgData.packages, 1);
            } else {
                showError(userData.message || pkgData.message || 'Failed to load data');
            }
        },
        // ANY fails
        function (xhr, status, error) {
            if (xhr.status === 401) {
                showError('Session expired. Redirecting to login...');
                setTimeout(function () { window.location.href = '/login/'; }, 1500);
            } else if (xhr.status === 404) {
                showError('User not found');
            } else {
                showError('Failed to load user packages. Please try again.');
            }
        }
    );
}

function goToUserPkgPage(page) {
    userPkgPage = page;
    renderUserPackages(userPkgUser, userPkgData, page);
}

function renderUserPackages(user, packages, page) {
    var totalSpent = 0;
    var confirmed = 0;
    $.each(packages, function (i, p) {
        if (p.status !== 'cancelled') totalSpent += p.price;
        if (p.status === 'confirmed') confirmed++;
    });

    var pkgCards = '';
    if (packages.length === 0) {
        pkgCards = '<div class="empty-state"><i class="fas fa-suitcase-rolling"></i><h3>No packages found</h3><p>This user hasn\'t booked any holiday packages yet.</p></div>';
    } else {
        var start = (page - 1) * PACKAGES_PER_PAGE;
        var paged = packages.slice(start, start + PACKAGES_PER_PAGE);
        pkgCards = renderPackageCards(paged, false);
    }

    var pagination = renderPagination(packages.length, PACKAGES_PER_PAGE, page, 'goToUserPkgPage');

    contentArea.html(
        '<div class="content-fade-in">' +
        '    <button class="back-btn" onclick="loadUsers()"><i class="fas fa-arrow-left"></i> Back to Users</button>' +
        '    <div class="overview-row">' +
        '        <div class="stats-row">' +
        '            <div class="stat-card"><div class="stat-icon cyan"><i class="fas fa-suitcase-rolling"></i></div><div class="stat-info"><h4>' + packages.length + '</h4><p>Total Packages</p></div></div>' +
        '            <div class="stat-card"><div class="stat-icon green"><i class="fas fa-check-circle"></i></div><div class="stat-info"><h4>' + confirmed + '</h4><p>Confirmed</p></div></div>' +
        '            <div class="stat-card"><div class="stat-icon purple"><i class="fas fa-rupee-sign"></i></div><div class="stat-info"><h4>' + formatCurrency(totalSpent) + '</h4><p>Total Spend</p></div></div>' +
        '        </div>' +
        '    </div>' +
        '    <div class="section-header">' +
        '        <div class="section-title">' +
        '            <div class="section-title-icon"><i class="fas fa-suitcase-rolling"></i></div>' +
        '            <div><h2>Packages for ' + escapeHtml(user.name) + '</h2><p>' + packages.length + ' package(s) booked</p></div>' +
        '        </div>' +
        '    </div>' +
        '    <div class="cards-grid">' + pkgCards + '</div>' +
        pagination +
        '</div>'
    );
}

// ========== PACKAGES Section ==========
function loadPackages() {
    apiCall({
        url: '/api/packages/',
        type: 'GET',

        success: function (response) {
            if (response.success) {
                allPackages = response.packages;
                pkgPage = 1;
                renderAllPackages(response.packages, 1);
                updateNavBadge('packages', response.packages.length);
            } else {
                showError(response.message || 'Failed to load packages');
            }
        }
    });
}

function goToPkgPage(page) {
    pkgPage = page;
    renderAllPackages(allPackages, page);
}

function renderAllPackages(packages, page) {
    var confirmed = 0, pending = 0, totalRevenue = 0;
    $.each(packages, function (i, p) {
        if (p.status === 'confirmed') confirmed++;
        if (p.status === 'pending') pending++;
        if (p.status !== 'cancelled') totalRevenue += p.price;
    });

    var start = (page - 1) * PACKAGES_PER_PAGE;
    var pagedPkgs = packages.slice(start, start + PACKAGES_PER_PAGE);
    var cards = renderPackageCards(pagedPkgs, true);
    var pagination = renderPagination(packages.length, PACKAGES_PER_PAGE, page, 'goToPkgPage');

    contentArea.html(
        '<div class="content-fade-in">' +
        '    <div class="overview-row">' +
        '        <div class="stats-row">' +
        '            <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-suitcase-rolling"></i></div><div class="stat-info"><h4>' + packages.length + '</h4><p>Total</p></div></div>' +
        '            <div class="stat-card"><div class="stat-icon green"><i class="fas fa-check-circle"></i></div><div class="stat-info"><h4>' + confirmed + '</h4><p>Confirmed</p></div></div>' +
        '            <div class="stat-card"><div class="stat-icon orange"><i class="fas fa-hourglass-half"></i></div><div class="stat-info"><h4>' + pending + '</h4><p>Pending</p></div></div>' +
        '            <div class="stat-card"><div class="stat-icon purple"><i class="fas fa-rupee-sign"></i></div><div class="stat-info"><h4>' + formatCurrency(totalRevenue) + '</h4><p>Revenue</p></div></div>' +
        '        </div>' +
        '    </div>' +
        '    <div class="section-header">' +
        '        <div class="section-title">' +
        '            <div class="section-title-icon"><i class="fas fa-suitcase-rolling"></i></div>' +
        '            <div><h2>All Holiday Packages</h2><p>' + packages.length + ' packages across all users</p></div>' +
        '        </div>' +
        '    </div>' +
        '    <div class="cards-grid">' + cards + '</div>' +
        pagination +
        '</div>'
    );
}

function renderPackageCards(packages, showUser) {
    var cards = '';
    $.each(packages, function (i, pkg) {
        var badgeClass = pkg.status === 'confirmed' ? 'badge-confirmed' : pkg.status === 'pending' ? 'badge-pending' : 'badge-cancelled';
        var inclusions = pkg.inclusions.map(function (inc) { return '<span class="inclusion-tag">' + escapeHtml(inc) + '</span>'; }).join('');
        var userRow = showUser && pkg.user_name ? '<div class="card-info-row"><i class="fas fa-user"></i> ' + escapeHtml(pkg.user_name) + '</div>' : '';

        cards +=
            '<div class="card">' +
            '    <div class="card-header">' +
            '        <div class="card-header-left">' +
            '            <div class="card-destination-icon"><i class="fas fa-map-marker-alt"></i></div>' +
            '            <div>' +
            '                <div class="card-title">' + escapeHtml(pkg.name) + '</div>' +
            '                <div class="card-subtitle"><i class="fas fa-map-pin"></i> ' + escapeHtml(pkg.destination) + '</div>' +
            '            </div>' +
            '        </div>' +
            '        <span class="badge ' + badgeClass + '">' + pkg.status + '</span>' +
            '    </div>' +
            '    <div class="card-body">' +
            userRow +
            '        <div class="card-info-row"><i class="fas fa-calendar-alt"></i> ' + formatDate(pkg.start_date) + ' - ' + formatDate(pkg.end_date) + '</div>' +
            '        <div class="card-info-row"><i class="fas fa-clock"></i> ' + escapeHtml(pkg.duration) + '</div>' +
            '        <div class="inclusions">' + inclusions + '</div>' +
            '    </div>' +
            '    <div class="card-footer">' +
            '        <div class="card-price">' + formatCurrency(pkg.price) + ' <span>per person</span></div>' +
            '    </div>' +
            '</div>';
    });
    return cards;
}

// ========== PAYMENTS Section ==========
function loadPayments() {
    apiCall({
        url: '/api/payments/options/',
        type: 'GET',

        success: function (response) {
            if (response.success) {
                renderPayments(response.options);
            } else {
                showError(response.message || 'Failed to load payment options');
            }
        }
    });
}

function getPaymentIcon(iconType) {
    var icons = {
        upi: 'fas fa-mobile-alt',
        card: 'fas fa-credit-card',
        bank: 'fas fa-university',
        wallet: 'fas fa-wallet',
        emi: 'fas fa-calendar-check'
    };
    return icons[iconType] || 'fas fa-money-bill';
}

function renderPayments(options) {
    var optionCards = '';
    $.each(options, function (i, opt) {
        optionCards +=
            '<div class="payment-option" id="pay-opt-' + opt.id + '" onclick="selectPayment(\'' + opt.id + '\')">' +
            '    <div class="payment-icon ' + opt.icon + '"><i class="' + getPaymentIcon(opt.icon) + '"></i></div>' +
            '    <h3>' + escapeHtml(opt.name) + '</h3>' +
            '    <p>' + escapeHtml(opt.description) + '</p>' +
            '</div>';
    });

    contentArea.html(
        '<div class="content-fade-in">' +
        '    <div class="section-header">' +
        '        <div class="section-title">' +
        '            <div class="section-title-icon"><i class="fas fa-credit-card"></i></div>' +
        '            <div><h2>Payment Gateway</h2><p>Select a payment method to proceed</p></div>' +
        '        </div>' +
        '    </div>' +
        '    <div class="payment-options-grid">' + optionCards + '</div>' +
        '    <div id="payment-form-container"></div>' +
        '</div>'
    );

    selectedPaymentMethod = null;
}

function selectPayment(methodId) {
    selectedPaymentMethod = methodId;

    $('.payment-option').removeClass('selected');
    $('#pay-opt-' + methodId).addClass('selected');

    var formHtml = '';
    switch (methodId) {
        case 'upi':
            formHtml = '<div class="form-group"><label>UPI ID</label><input type="text" id="pay-upi-id" placeholder="yourname@upi"></div>';
            break;
        case 'card':
            formHtml =
                '<div class="form-group"><label>Name on Card</label><input type="text" id="pay-card-name" placeholder="John Doe"></div>' +
                '<div class="form-group"><label>Card Number</label><input type="text" id="pay-card-number" placeholder="1234 5678 9012 3456" maxlength="19" oninput="formatCardNumber(this)"></div>' +
                '<div class="form-row">' +
                '    <div class="form-group"><label>Expiry Date</label><input type="text" id="pay-card-expiry" placeholder="MM/YY" maxlength="5" oninput="formatExpiry(this)"></div>' +
                '    <div class="form-group"><label>CVV</label><input type="password" id="pay-card-cvv" placeholder="CVV" maxlength="4"></div>' +
                '</div>';
            break;
        case 'netbanking':
            formHtml =
                '<div class="form-group"><label>Select Bank</label>' +
                '<select id="pay-bank"><option value="">Choose your bank</option>' +
                '<option>State Bank of India</option><option>HDFC Bank</option><option>ICICI Bank</option>' +
                '<option>Axis Bank</option><option>Punjab National Bank</option><option>Bank of Baroda</option>' +
                '<option>Kotak Mahindra Bank</option></select></div>';
            break;
        case 'wallet':
            formHtml =
                '<div class="form-group"><label>Wallet Provider</label>' +
                '<select id="pay-wallet"><option value="">Select wallet</option>' +
                '<option>Paytm</option><option>Amazon Pay</option><option>Mobikwik</option><option>Freecharge</option></select></div>' +
                '<div class="form-group"><label>Mobile Number</label><input type="tel" id="pay-mobile" placeholder="+91 98765 43210" maxlength="15"></div>';
            break;
        case 'emi':
            formHtml =
                '<div class="form-group"><label>Card Number</label><input type="text" id="pay-emi-card" placeholder="1234 5678 9012 3456" maxlength="19" oninput="formatCardNumber(this)"></div>' +
                '<div class="form-row">' +
                '    <div class="form-group"><label>Expiry Date</label><input type="text" id="pay-emi-expiry" placeholder="MM/YY" maxlength="5" oninput="formatExpiry(this)"></div>' +
                '    <div class="form-group"><label>CVV</label><input type="password" id="pay-emi-cvv" placeholder="CVV" maxlength="4"></div>' +
                '</div>' +
                '<div class="form-group"><label>EMI Tenure</label>' +
                '<select id="pay-emi-tenure"><option value="">Select tenure</option>' +
                '<option>3 Months (No Cost EMI)</option><option>6 Months (No Cost EMI)</option>' +
                '<option>9 Months</option><option>12 Months</option></select></div>';
            break;
    }

    $('#payment-form-container').html(
        '<div class="payment-form-area content-fade-in">' +
        '    <h3><i class="fas fa-lock" style="color: var(--success); margin-right: 10px; font-size: 15px;"></i>Secure Payment</h3>' +
        formHtml +
        '    <button class="btn-pay" id="btn-pay" onclick="processPayment()"><i class="fas fa-shield-alt"></i> Pay Securely</button>' +
        '</div>'
    );
}

function processPayment() {
    if (!selectedPaymentMethod) return;

    var $btn = $('#btn-pay');

    $.ajax({
        url: '/api/payments/process/',
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ method: selectedPaymentMethod, amount: 25000 }),
        dataType: 'json',
        timeout: 15000,

        beforeSend: function () {
            $btn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Processing...');
        },

        success: function (response) {
            if (response.success) {
                showSuccessModal(response.transaction_id, response.message);
            } else {
                showPaymentError(response.message || 'Payment failed. Please try again.');
                $btn.prop('disabled', false).html('<i class="fas fa-shield-alt"></i> Pay Securely');
            }
        },

        error: function (xhr, status, error) {
            var msg = 'Payment failed.';
            if (xhr.status === 0) msg = 'Network error. Payment not processed.';
            else if (xhr.status === 401) msg = 'Session expired. Please login again.';
            else if (xhr.status === 500) msg = 'Server error. Your payment was not charged.';
            else if (status === 'timeout') msg = 'Payment timed out. Please check your account before retrying.';

            showPaymentError(msg);
        },

        complete: function () {
            $btn.prop('disabled', false).html('<i class="fas fa-shield-alt"></i> Pay Securely');
        }
    });
}

function showPaymentError(msg) {
    // Show error below the pay button
    var $container = $('#payment-form-container');
    $container.find('.payment-error').remove();
    $container.append(
        '<div class="payment-error" style="margin-top:12px;padding:14px 18px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;color:#dc2626;font-size:14px;display:flex;align-items:center;gap:10px;">' +
        '<i class="fas fa-exclamation-circle"></i> ' + escapeHtml(msg) +
        '</div>'
    );
}

function showSuccessModal(txnId, message) {
    var $modal = $(
        '<div class="modal-overlay">' +
        '    <div class="modal">' +
        '        <div class="modal-icon"><i class="fas fa-check"></i></div>' +
        '        <h3>Payment Successful!</h3>' +
        '        <p>' + escapeHtml(message) + '</p>' +
        '        <div class="txn-id">' + escapeHtml(txnId) + '</div>' +
        '        <button class="btn btn-primary" style="width:100%;justify-content:center;" id="modal-done-btn">Done</button>' +
        '    </div>' +
        '</div>'
    );
    $('body').append($modal);

    $modal.on('click', '#modal-done-btn', function () {
        $modal.remove();
        loadPayments();
    });
}

// ========== Helpers ==========
function updateNavBadge(section, count) {
    var $badge = $('#nav-badge-' + section);
    $badge.text(count).addClass('visible');
}

function showError(msg) {
    contentArea.html(
        '<div class="empty-state">' +
        '    <i class="fas fa-exclamation-triangle"></i>' +
        '    <h3>' + escapeHtml(msg) + '</h3>' +
        '    <p>Please try again</p>' +
        '</div>'
    );
}

function formatCardNumber(input) {
    var value = input.value.replace(/\D/g, '');
    value = value.replace(/(.{4})/g, '$1 ').trim();
    input.value = value;
}

function formatExpiry(input) {
    var value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2);
    }
    input.value = value;
}

function formatDate(dateStr) {
    var d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCurrency(amount) {
    if (amount >= 100000) {
        return '\u20B9' + (amount / 100000).toFixed(1) + 'L';
    }
    return '\u20B9' + amount.toLocaleString('en-IN');
}

function escapeHtml(text) {
    return $('<div>').text(text).html();
}
