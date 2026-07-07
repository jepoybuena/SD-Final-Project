// manage-users.js
if (!api.isLoggedIn()) {
  window.location.href = 'admin-login.html';
}

const usersTableBody = document.querySelector('#usersTable tbody');
const paginationEl = document.getElementById('pagination');
const resultCountEl = document.getElementById('resultCount');
const detailModalEl = document.getElementById('userDetailModal');
const detailCloseBtn = document.getElementById('detailCloseBtn');
const detailModalBackdrop = document.getElementById('detailModalBackdrop');
const detailPanel = document.getElementById('userDetailPanel');
const detailNameEl = document.getElementById('detailName');
const detailEmailEl = document.getElementById('detailEmail');
const detailStatusEl = document.getElementById('detailStatus');
const detailRoleEl = document.getElementById('detailRole');
const detailPhoneEl = document.getElementById('detailPhone');
const detailWalletEl = document.getElementById('detailWallet');
const detailDonatedEl = document.getElementById('detailDonated');
const detailCreatedAtEl = document.getElementById('detailCreatedAt');
const detailUpdatedAtEl = document.getElementById('detailUpdatedAt');
const detailLastLoginEl = document.getElementById('detailLastLogin');
const detailPreferredPaymentEl = document.getElementById('detailPreferredPayment');
const detailMethodsEl = document.getElementById('detailMethods');
const detailDonationsEl = document.getElementById('detailDonations');
const detailDepositsEl = document.getElementById('detailDeposits');
const detailDonationCountEl = document.getElementById('detailDonationCount');
const detailDepositCountEl = document.getElementById('detailDepositCount');
const detailToggleBtn = document.getElementById('detailToggleBtn');
const detailRefreshBtn = document.getElementById('detailRefreshBtn');
let currentPage = 1;
const limit = 12;
let activeUserId = null;
let selectedDetail = null;
const userCache = new Map();

function openDetailModal() {
  if (!detailModalEl) return;
  detailModalEl.classList.add('is-open');
  detailModalEl.setAttribute('aria-hidden', 'false');
}

function closeDetailModal() {
  if (!detailModalEl) return;
  detailModalEl.classList.remove('is-open');
  detailModalEl.setAttribute('aria-hidden', 'true');
}

function formatDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return date.toLocaleString();
}

function formatMoney(value) {
  return window.formatCurrency(value);
}

function formatPreferredPayment(user) {
  const preferred = user?.preferredPaymentMethod;
  if (!preferred) return 'None';

  if (typeof preferred === 'object') {
    if (preferred.type === 'card' && preferred.cardDetails) {
      return `${preferred.label || 'Card'} • ${preferred.cardDetails.brand || 'Card'} •••• ${preferred.cardDetails.last4 || '0000'}`;
    }
    if (preferred.type === 'e-wallet' && preferred.walletDetails) {
      return `${preferred.label || 'E-Wallet'} • ${preferred.walletDetails.provider || 'Provider'}`;
    }
    if (preferred.type === 'bank-transfer' && preferred.bankDetails) {
      return `${preferred.label || 'Bank Transfer'} • ${preferred.bankDetails.bankName || 'Bank'}`;
    }
    return preferred.label || preferred.type || 'Payment method';
  }

  return String(preferred);
}

function renderDetailPanel(user) {
  if (!detailPanel || !user) return;

  selectedDetail = user;
  detailNameEl.textContent = user.name || 'Unnamed user';
  detailEmailEl.textContent = user.email || 'No email available';
  detailStatusEl.textContent = user.isActive ? 'Active' : 'Disabled';
  detailRoleEl.textContent = user.role || 'donor';
  detailPhoneEl.textContent = user.phone || 'No phone number';
  detailWalletEl.textContent = formatMoney(user.walletBalance);
  detailDonatedEl.textContent = formatMoney(user.totalDonated);
  detailDonationCountEl.textContent = String(user.donations?.length || 0);
  detailDepositCountEl.textContent = String(user.deposits?.length || 0);
  detailCreatedAtEl.textContent = formatDate(user.createdAt);
  detailUpdatedAtEl.textContent = formatDate(user.updatedAt);
  detailLastLoginEl.textContent = formatDate(user.lastLogin);
  detailPreferredPaymentEl.textContent = formatPreferredPayment(user);

  const paymentMethods = Array.isArray(user.paymentMethods)
    ? user.paymentMethods
    : user.preferredPaymentMethod
      ? [user.preferredPaymentMethod]
      : [];
  detailMethodsEl.innerHTML = paymentMethods.length > 0
    ? paymentMethods.map((method) => {
        if (method.type === 'card') {
          return `<div class="detail-item">${method.label || 'Card'} • ${method.cardDetails?.brand || 'Card'} •••• ${method.cardDetails?.last4 || '0000'}</div>`;
        }
        if (method.type === 'e-wallet') {
          return `<div class="detail-item">${method.label || 'E-Wallet'} • ${method.walletDetails?.provider || 'Wallet'}${method.walletDetails?.identifier ? ' • ' + method.walletDetails.identifier : ''}</div>`;
        }
        if (method.type === 'bank-transfer') {
          return `<div class="detail-item">${method.label || 'Bank'} • ${method.bankDetails?.bankName || 'Bank'}${method.bankDetails?.accountNumber ? ' • ' + method.bankDetails.accountNumber : ''}</div>`;
        }
        return `<div class="detail-item">${method.label || method.type || 'Method'}</div>`;
      }).join('')
    : '<div class="detail-item">No saved payment methods</div>';

  const donations = Array.isArray(user.donations) ? user.donations : [];
  detailDonationsEl.innerHTML = donations.length > 0
    ? donations.slice(0, 5).map((donation) => `
        <div class="detail-item">
          <strong>${donation.category || 'Unknown'}</strong>
          <div>${window.formatCurrency(donation.amount || 0)} • ${donation.status || 'pending'} • ${formatDate(donation.createdAt || donation.donatedAt)}</div>
        </div>
      `).join('')
    : '<div class="detail-item">No donations on record</div>';

  const deposits = Array.isArray(user.deposits) ? user.deposits : [];
  detailDepositsEl.innerHTML = deposits.length > 0
    ? deposits.slice(0, 5).map((deposit) => `
        <div class="detail-item">
          <strong>${deposit.method || 'Deposit'}</strong>
          <div>${window.formatCurrency(deposit.amount || 0)} • ${deposit.status || 'pending'} • ${formatDate(deposit.createdAt || deposit.depositedAt)}</div>
        </div>
      `).join('')
    : '<div class="detail-item">No deposits on record</div>';

  if (detailToggleBtn) {
    detailToggleBtn.textContent = user.isActive ? 'Disable' : 'Enable';
  }
}

async function loadUserDetail(id, force = false) {
  if (!id) return;

  try {
    if (!force && userCache.has(id)) {
      renderDetailPanel(userCache.get(id));
      openDetailModal();
      return;
    }

    const response = await api.getUserDetails(id);
    const user = response?.user || response;
    if (user) {
      user.donations = response?.donations || [];
      user.deposits = response?.deposits || [];
      user.paymentMethods = response?.paymentMethods || [];
    }
    if (!user) return;
    userCache.set(id, user);
    renderDetailPanel(user);
    openDetailModal();
  } catch (error) {
    console.error('Error loading user detail:', error);
    if (detailNameEl) detailNameEl.textContent = 'Unable to load user';
    if (detailEmailEl) detailEmailEl.textContent = error.message;
  }
}

async function loadUsers(page = 1) {
  try {
    usersTableBody.innerHTML = '<tr><td colspan="6">Loading users…</td></tr>';
    const res = await api.getAllUsers(page, limit);
    const users = res.users || [];

    if (users.length === 0) {
      usersTableBody.innerHTML = '<tr><td colspan="6">No users found</td></tr>';
      paginationEl.innerHTML = '';
      resultCountEl.textContent = '';
      if (detailNameEl) detailNameEl.textContent = 'No users available';
      return;
    }

    usersTableBody.innerHTML = users.map(u => `
      <tr data-id="${u._id}" tabindex="0">
        <td>${u.name || '-'}</td>
        <td>${u.email || '-'}</td>
        <td>${u.phone || '-'}</td>
        <td>${u.role || '-'}</td>
        <td>${u.isActive ? 'Active' : 'Disabled'}</td>
        <td>
          <div class="user-actions">
            <button class="button small view-btn" type="button">View</button>
            <button class="button small toggle-btn" type="button">${u.isActive ? 'Disable' : 'Enable'}</button>
          </div>
        </td>
      </tr>
    `).join('');

    // Attach handlers
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = e.target.closest('tr').dataset.id;
        document.querySelectorAll('#usersTable tbody tr').forEach((tr) => tr.classList.remove('is-selected'));
        e.target.closest('tr').classList.add('is-selected');
        activeUserId = id;
        await loadUserDetail(id, true);
      });
    });

    document.querySelectorAll('.toggle-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const tr = e.target.closest('tr');
        const id = tr.dataset.id;
        const currentlyActive = tr.children[4].textContent === 'Active';
        const newState = !currentlyActive;
        try {
          await api.updateUserStatus(id, newState);
          // simple refresh
          loadUsers(currentPage);
          if (activeUserId === id) {
            const updated = userCache.get(id);
            if (updated) {
              updated.isActive = newState;
              userCache.set(id, updated);
              renderDetailPanel(updated);
            }
          }
        } catch (err) {
          if (detailStatusEl) detailStatusEl.textContent = 'Error updating user: ' + err.message;
        }
      });
    });

    // Pagination
    const pages = res.pages || 1;
    paginationEl.innerHTML = '';
    for (let p = 1; p <= pages; p++) {
      const btn = document.createElement('button');
      btn.className = 'button small';
      btn.textContent = p;
      if (p === page) btn.disabled = true;
      btn.addEventListener('click', () => { currentPage = p; loadUsers(p); });
      paginationEl.appendChild(btn);
    }

    resultCountEl.textContent = `${res.total || users.length} users`;

  } catch (err) {
    usersTableBody.innerHTML = `<tr><td colspan="6">Error loading users: ${err.message}</td></tr>`;
    console.error(err);
    if (detailNameEl) detailNameEl.textContent = 'Unable to load users';
    if (detailEmailEl) detailEmailEl.textContent = err.message;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('refreshBtn').addEventListener('click', () => loadUsers(currentPage));
  if (detailRefreshBtn) {
    detailRefreshBtn.addEventListener('click', () => {
      if (activeUserId) {
        loadUserDetail(activeUserId, true);
      }
    });
  }

  if (detailCloseBtn) {
    detailCloseBtn.addEventListener('click', closeDetailModal);
  }

  if (detailModalBackdrop) {
    detailModalBackdrop.addEventListener('click', closeDetailModal);
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeDetailModal();
    }
  });

  if (detailToggleBtn) {
    detailToggleBtn.addEventListener('click', async () => {
      if (!selectedDetail?._id) return;
      const newState = !selectedDetail.isActive;
      try {
        await api.updateUserStatus(selectedDetail._id, newState);
        selectedDetail.isActive = newState;
        renderDetailPanel(selectedDetail);
        loadUsers(currentPage);
      } catch (error) {
        if (detailStatusEl) detailStatusEl.textContent = error.message;
      }
    });
  }

  loadUsers(currentPage);
});
