// dashboard.js - load profile and donations
if (!api.isLoggedIn()) {
  window.location.href = 'login.html';
}

async function loadDashboard() {
  try {
    const profileRes = await api.getUserProfile();
    const donationsRes = await api.getUserDonations();

    const user = profileRes?.user || {};
    const donations = donationsRes?.donations || [];

    const nameEl = document.getElementById('userName');
    const emailEl = document.getElementById('userEmail');
    const walletEl = document.getElementById('walletBalance');
    const totalDonatedEl = document.getElementById('totalDonated');
    const activityListEl = document.getElementById('activityList');

    if (nameEl) nameEl.textContent = user.name || 'Donor';
    if (emailEl) emailEl.textContent = user.email || '';
    if (walletEl) walletEl.textContent = window.formatCurrency(user.walletBalance);
    if (totalDonatedEl) totalDonatedEl.textContent = window.formatCurrency(user.totalDonated);

    if (activityListEl) {
      const completedDonations = donations.filter(d => d.status === 'completed');
      if (completedDonations.length > 0) {
        const activityHTML = completedDonations.slice(0, 5).map(d => `
          <article class="activity-item">
            <div>
              <strong>${(d.category || '').charAt(0).toUpperCase() + (d.category || '').slice(1)} Donation</strong>
              <span>Amount: ${window.formatCurrency(d.amount)} • Status: ${d.status}</span>
            </div>
            <span>${new Date(d.createdAt).toLocaleDateString()}</span>
          </article>
        `).join('');
        activityListEl.innerHTML = activityHTML;
      } else {
        activityListEl.innerHTML = `
          <article class="activity-item">
            <div><strong>No donations yet</strong><span>Start by making your first donation</span></div>
          </article>
        `;
      }
    }
  } catch (error) {
    console.error('Error loading dashboard:', error);
    if (error.status === 401 || error.status === 403) {
      // Use global logout helper so redirect goes to homepage
      window.logout && window.logout();
      return;
    }
    const activityListEl = document.getElementById('activityList');
    if (activityListEl) {
      activityListEl.innerHTML = `
        <article class="activity-item" style="background: #ffe4e4;">
          <div><strong>Error loading data</strong><span>${error.message}</span></div>
        </article>
      `;
    }
  }
}

// Bind UI and start only after DOM is ready to avoid missing elements
document.addEventListener('DOMContentLoaded', () => {
  try {
    const btn = document.getElementById('logoutBtn');
    if (btn) btn.addEventListener('click', () => { window.logout && window.logout(); });
  } catch (e) {}

  // Load dashboard data
  loadDashboard();
});
